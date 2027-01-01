package audit

import (
	"path/filepath"
	"testing"
)

func TestAddRequiresInitialization(t *testing.T) {
	db = nil
	if err := Add("cmd", 1000, ActionDenied, "", "", TypeUser, "test"); err == nil {
		t.Fatal("Add succeeded without an initialized database")
	}
}

func TestInitWithPathAndAdd(t *testing.T) {
	path := filepath.Join(t.TempDir(), "audit.db")
	if err := InitWithPath(path); err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() {
		db = nil
	})

	if err := Add("cmd", 1000, ActionApproved, "pkg", "signer", TypeSignature, "test"); err != nil {
		t.Fatal(err)
	}

	var count int64
	if err := db.Model(&Audit{}).Count(&count).Error; err != nil {
		t.Fatal(err)
	}
	if count != 1 {
		t.Fatalf("audit rows = %d, want 1", count)
	}

	cleared, err := Clear()
	if err != nil {
		t.Fatal(err)
	}
	if cleared != 1 {
		t.Fatalf("cleared rows = %d, want 1", cleared)
	}
	if err = db.Model(&Audit{}).Count(&count).Error; err != nil {
		t.Fatal(err)
	}
	if count != 0 {
		t.Fatalf("audit rows after clear = %d, want 0", count)
	}
}
