package audit

import (
	"fmt"

	"github.com/glebarez/sqlite"
	"gorm.io/gorm"
)

var (
	db  *gorm.DB
	dsn = "/var/packages/SimplePermissionManager/var/audit.db"
)

func Init() error {
	return InitWithPath(dsn)
}

func InitWithPath(path string) error {
	var err error
	db, err = gorm.Open(sqlite.Open(path), &gorm.Config{})
	if err != nil {
		db = nil
		return fmt.Errorf("connect audit database %s: %w", path, err)
	}

	if err = db.AutoMigrate(&Audit{}); err != nil {
		db = nil
		return fmt.Errorf("migrate audit database %s: %w", path, err)
	}
	return nil
}
