package main

import (
	"os"
	"os/user"
	"path/filepath"
	"strings"
	"testing"
)

func environmentMap(t *testing.T, env []string) map[string]string {
	t.Helper()
	result := make(map[string]string, len(env))
	for _, entry := range env {
		key, value, ok := strings.Cut(entry, "=")
		if !ok {
			t.Fatalf("malformed environment entry %q", entry)
		}
		result[key] = value
	}
	return result
}

func TestSignedCommandEnvironment(t *testing.T) {
	t.Setenv("PATH", "/tmp/untrusted-bin")
	t.Setenv("LD_PRELOAD", "/tmp/untrusted.so")
	t.Setenv("BASH_ENV", "/tmp/untrusted.sh")
	t.Setenv("LANG", "C.UTF-8")

	env := environmentMap(t, signedCommandEnvironment())
	if env["PATH"] != signedCommandPath {
		t.Fatalf("PATH = %q, want %q", env["PATH"], signedCommandPath)
	}
	if env["HOME"] != "/root" || env["USER"] != "root" || env["LOGNAME"] != "root" {
		t.Fatalf("unexpected identity environment: %#v", env)
	}
	if env["LANG"] != "C.UTF-8" {
		t.Fatalf("LANG = %q, want locale preserved", env["LANG"])
	}
	for _, key := range []string{"LD_PRELOAD", "BASH_ENV"} {
		if _, ok := env[key]; ok {
			t.Fatalf("%s must not be inherited", key)
		}
	}
}

func TestIsFileWritableBy(t *testing.T) {
	path := filepath.Join(t.TempDir(), "command")
	if err := os.WriteFile(path, []byte("#!/bin/sh\n"), 0644); err != nil {
		t.Fatal(err)
	}
	info, err := os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}

	groups, err := os.Getgroups()
	if err != nil {
		t.Fatal(err)
	}
	writable, err := isFileWritableBy(info, os.Getuid(), os.Getgid(), groups)
	if err != nil {
		t.Fatal(err)
	}
	if !writable {
		t.Fatal("owner-writable file was not reported as writable")
	}

	if err = os.Chmod(path, 0444); err != nil {
		t.Fatal(err)
	}
	info, err = os.Stat(path)
	if err != nil {
		t.Fatal(err)
	}
	writable, err = isFileWritableBy(info, os.Getuid(), os.Getgid(), groups)
	if err != nil {
		t.Fatal(err)
	}
	if writable {
		t.Fatal("read-only file was reported as writable")
	}
}

func TestOpenRegularPIDFileRejectsSymlink(t *testing.T) {
	dir := t.TempDir()
	target := filepath.Join(dir, "target")
	link := filepath.Join(dir, "pid")
	if err := os.WriteFile(target, []byte("keep"), 0644); err != nil {
		t.Fatal(err)
	}
	if err := os.Symlink(target, link); err != nil {
		t.Fatal(err)
	}

	file, err := openRegularPIDFile(link, 0644)
	if err == nil {
		_ = file.Close()
		t.Fatal("openRegularPIDFile accepted a symlink")
	}
	data, err := os.ReadFile(target)
	if err != nil {
		t.Fatal(err)
	}
	if string(data) != "keep" {
		t.Fatalf("symlink target was modified: %q", data)
	}
}

func TestWritePIDFileTruncatesExistingContent(t *testing.T) {
	path := filepath.Join(t.TempDir(), "service.pid")
	if err := os.WriteFile(path, []byte("999999"), 0644); err != nil {
		t.Fatal(err)
	}

	file, err := openRegularPIDFile(path, 0644)
	if err != nil {
		t.Fatal(err)
	}
	if err = writePIDFile(file, 4321); err != nil {
		_ = file.Close()
		t.Fatal(err)
	}
	if err = file.Close(); err != nil {
		t.Fatal(err)
	}

	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if string(data) != "4321" {
		t.Fatalf("pid file = %q, want %q", data, "4321")
	}
}

func TestOpenPIDFileAsCaller(t *testing.T) {
	account, err := user.Current()
	if err != nil {
		t.Fatal(err)
	}
	if account.Uid == "0" {
		t.Skip("root can bypass the caller permission check")
	}

	path := filepath.Join(t.TempDir(), "service.pid")
	file, err := openPIDFileAsCaller(path, account)
	if err != nil {
		t.Fatal(err)
	}
	if err = writePIDFile(file, 2468); err != nil {
		_ = file.Close()
		t.Fatal(err)
	}
	if err = file.Close(); err != nil {
		t.Fatal(err)
	}

	data, err := os.ReadFile(path)
	if err != nil {
		t.Fatal(err)
	}
	if string(data) != "2468" {
		t.Fatalf("pid file = %q, want %q", data, "2468")
	}
}

func TestSignedCommandRunsThroughDescriptor(t *testing.T) {
	script := filepath.Join(t.TempDir(), "signed-command.sh")
	if err := os.WriteFile(script, []byte("#!/bin/sh\nprintf '%s' \"$1\"\n"), 0755); err != nil {
		t.Fatal(err)
	}
	commandFile, err := os.Open(script)
	if err != nil {
		t.Fatal(err)
	}

	subProcess := newSignedCommand([]string{script, "descriptor-ok"}, commandFile)
	output, err := subProcess.CombinedOutput()
	if closeErr := commandFile.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		t.Fatalf("signed command failed: %v, output=%q", err, output)
	}
	if string(output) != "descriptor-ok" {
		t.Fatalf("signed command output = %q, want %q", output, "descriptor-ok")
	}
}

func TestLoadConfigDefaultsEnabledToTrue(t *testing.T) {
	originalConfigPath := configPath
	configPath = filepath.Join(t.TempDir(), "config.json")
	t.Cleanup(func() {
		configPath = originalConfigPath
	})

	if err := os.WriteFile(configPath, []byte(`{"trustSignature":true}`), 0600); err != nil {
		t.Fatal(err)
	}
	config, err := loadConfig()
	if err != nil {
		t.Fatal(err)
	}
	if !config.Enabled {
		t.Fatal("legacy config without enabled must default to enabled")
	}
	if !config.TrustSignature {
		t.Fatal("trustSignature was not loaded")
	}

	if err = os.WriteFile(configPath, []byte(`{"trustSignature":false,"enabled":false}`), 0600); err != nil {
		t.Fatal(err)
	}
	config, err = loadConfig()
	if err != nil {
		t.Fatal(err)
	}
	if config.Enabled {
		t.Fatal("explicit enabled=false was ignored")
	}
}

func TestIsSPMPackageUser(t *testing.T) {
	originalPermissionsPath := permissionsPath
	permissionsPath = filepath.Join(t.TempDir(), "permissions.json")
	t.Cleanup(func() {
		permissionsPath = originalPermissionsPath
	})

	if err := os.WriteFile(
		permissionsPath,
		[]byte(`{"packages":{"SimplePermissionManager":{"uid":1234}},"users":{}}`),
		0600,
	); err != nil {
		t.Fatal(err)
	}
	if !isSPMPackageUser(1234) {
		t.Fatal("SPM package user was not recognized")
	}
	if isSPMPackageUser(5678) {
		t.Fatal("unrelated user was recognized as the SPM package user")
	}
}
