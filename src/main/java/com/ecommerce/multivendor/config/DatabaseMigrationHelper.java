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
 * Safe, non-destructive startup helper:
 * 1. Syncs legacy MySQL 'user' table into 'users' table if present.
 * 2. Keeps soft-delete state consistent between product and category.
 * 3. Ensures 'product_seq' starts past MAX(product.id) after switching Product ID
 *    generation from IDENTITY to SEQUENCE for Hibernate JDBC batching.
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
            String dbLower = dbProductName != null ? dbProductName.toLowerCase() : "";

            if (dbLower.contains("mysql")) {
                syncLegacyMySqlUserTable();
                syncMySqlProductCategorySoftDelete();
                syncMySqlProductSequence();
            } else if (dbLower.contains("postgresql")) {
                syncPostgresProductCategorySoftDelete();
                syncPostgresProductSequence();
            }
        } catch (Exception e) {
            log.info("[MigrationHelper] Notice: {}", e.getMessage());
        }
    }

    private void syncLegacyMySqlUserTable() {
        Integer legacyUserTableExists = jdbcTemplate.queryForObject(
            "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = 'user'",
            Integer.class
        );
        if (legacyUserTableExists != null && legacyUserTableExists > 0) {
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
    }

    private void syncMySqlProductCategorySoftDelete() {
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

    private void syncMySqlProductSequence() {
        try {
            Long maxId = jdbcTemplate.queryForObject("SELECT COALESCE(MAX(id), 0) FROM product", Long.class);
            Long seqVal = jdbcTemplate.queryForObject("SELECT next_val FROM product_seq LIMIT 1", Long.class);
            if (maxId != null && seqVal != null && seqVal <= maxId) {
                long newNextVal = maxId + 50;
                jdbcTemplate.update("UPDATE product_seq SET next_val = ?", newNextVal);
                log.info("[MigrationHelper] Advanced MySQL product_seq to {} (max product id was {}).", newNextVal, maxId);
            }
        } catch (Exception ex) {
            log.info("[MigrationHelper] MySQL product_seq sync notice: {}", ex.getMessage());
        }
    }

    private void syncPostgresProductCategorySoftDelete() {
        try {
            int syncedProducts = jdbcTemplate.update(
                "UPDATE product p SET is_deleted = true FROM category c " +
                "WHERE p.category_id = c.id AND p.is_deleted = false AND c.is_deleted = true"
            );
            if (syncedProducts > 0) {
                log.info("[MigrationHelper] Soft-deleted {} product(s) referencing soft-deleted categories.", syncedProducts);
            }
        } catch (Exception ex) {
            log.info("[MigrationHelper] Postgres product/category consistency check notice: {}", ex.getMessage());
        }
    }

    private void syncPostgresProductSequence() {
        try {
            Long maxId = jdbcTemplate.queryForObject("SELECT COALESCE(MAX(id), 0) FROM product", Long.class);
            if (maxId != null && maxId > 0) {
                Long lastVal = jdbcTemplate.queryForObject(
                    "SELECT CASE WHEN is_called THEN last_value ELSE last_value - 1 END FROM product_seq",
                    Long.class
                );
                if (lastVal != null && lastVal < maxId) {
                    jdbcTemplate.queryForObject("SELECT setval('product_seq', ?, true)", Long.class, maxId);
                    log.info("[MigrationHelper] Advanced PostgreSQL product_seq to {}.", maxId);
                }
            }
        } catch (Exception ex) {
            log.info("[MigrationHelper] Postgres product_seq sync notice: {}", ex.getMessage());
        }
    }
}
