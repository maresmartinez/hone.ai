Rails.application.config.active_record.encryption.primary_key = ENV.fetch("ACTIVE_RECORD_ENCRYPTION_PRIMARY_KEY", "cEtYZqzBtaLWZZSdVCTRxs1ob58OA4sU")
Rails.application.config.active_record.encryption.deterministic_key = ENV.fetch("ACTIVE_RECORD_ENCRYPTION_DETERMINISTIC_KEY", "3ZF0xyWDnUMDw7lyV0niWEYDNr1vFHbQ")
Rails.application.config.active_record.encryption.key_derivation_salt = ENV.fetch("ACTIVE_RECORD_ENCRYPTION_KEY_DERIVATION_SALT", "1gZPO8cxsmV90mC0dyuwTjGvV4Y4OOou")
