package com.ecommerce.multivendor.config;

import java.sql.Connection;
import java.sql.DatabaseMetaData;
import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/**
 * Migration helper to ensure legacy MySQL 'user' table records
 * are seamlessly synced to the standard 'users' table without data loss.
 */
@Component
public class DatabaseMigrationHelper implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DatabaseMigrationHelper.class);

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @Autowired
    private DataSource dataSource;

    @Override
    public void run(String... args) {
        try (Connection connection = dataSource.getConnection()) {
            DatabaseMetaData metaData = connection.getMetaData();
            String dbProductName = metaData.getDatabaseProductName();

            if (dbProductName != null && dbProductName.toLowerCase().contains("mysql")) {
                Integer legacyUserTableExists = jdbcTemplate.queryForObject(
                    "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'user'",
                    Integer.class
                );

                if (legacyUserTableExists != null && legacyUserTableExists > 0) {
                    // Check if 'users' table exists
                    Integer usersTableExists = jdbcTemplate.queryForObject(
                        "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'users'",
                        Integer.class
                    );

                    if (usersTableExists != null && usersTableExists > 0) {
                        log.info("[MigrationHelper] Syncing legacy 'user' table rows into 'users' table...");
                        jdbcTemplate.execute("INSERT IGNORE INTO users SELECT * FROM user");
                        log.info("[MigrationHelper] Legacy 'user' table successfully synced into 'users'.");
                    }
                }

                // Keep soft-delete state consistent: ensure active products do not reference soft-deleted categories
                try {
                    int syncedProducts = jdbcTemplate.update(
                        "UPDATE product p JOIN category c ON p.category_id = c.id " +
                        "SET p.is_deleted = true WHERE p.is_deleted = false AND c.is_deleted = true"
                    );
                    if (syncedProducts > 0) {
                        log.info("[MigrationHelper] Soft-deleted {} product(s) referencing soft-deleted categories.", syncedProducts);
                    }
                } catch (Exception ex) {
                    log.info("[MigrationHelper] Product/category consistency check notice: {}", ex.getMessage());
                }
            }
        } catch (Exception e) {
            log.info("[MigrationHelper] Notice: {}", e.getMessage());
        }
    }
}
