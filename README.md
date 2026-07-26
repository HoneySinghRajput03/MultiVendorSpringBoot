# Scalable Multi-Vendor E-Commerce Backend

A scalable backend application built using Spring Boot, Hibernate (JPA), and MySQL that provides a complete data access layer for a multi-vendor e-commerce platform. The project demonstrates clean architecture, optimized database design, RESTful APIs, and efficient entity relationships.

 </> Features
 User Management
 Product Management
 Category Management
 Shopping Cart Management
 Order & Order Item Management
 Customer Profile Management
 Pagination Support
 Database Indexing for Faster Queries
 Soft Delete Implementation (Hibernate)
 Optimized Hibernate Entity Relationships
 Custom Exception Handling
 Layered Architecture
 RESTful APIs
 Tech Stack
</> Backend 
Java 17
Spring Boot
Spring Data JPA
Hibernate ORM
Maven
</> Database
MySQL
</> API Testing
Postman
</> Build Tool
Maven
</> Project Structure
src
 ├── controller
 ├── service
 ├── repository
 ├── entity
 ├── dto
 ├── exception
 └── resources
</> Entity Relationship
User ↔ CustomerProfile (One-to-One)
Order ↔ OrderItem (One-to-Many)
Product ↔ Category (Many-to-One)
Cart ↔ Product (Many-to-Many)
</> REST APIs
User
POST   /users
GET    /users
GET    /users/{id}
PUT    /users/{id}
DELETE /users/{id}
Customer Profile
POST   /profiles
GET    /profiles
GET    /profiles/{id}
PUT    /profiles/{id}
DELETE /profiles/{id}
Category
POST   /categories
GET    /categories
GET    /categories/{id}
PUT    /categories/{id}
DELETE /categories/{id}
Product
POST   /products
GET    /products
GET    /products/{id}
PUT    /products/{id}
DELETE /products/{id}
Cart
POST   /cart/{customerId}/add/{productId}
DELETE /cart/{customerId}/remove/{productId}
GET    /cart/{customerId}
DELETE /cart/{customerId}/clear
Order
POST   /orders
GET    /orders
GET    /orders/{id}
PUT    /orders/{id}
DELETE /orders/{id}
Order Item
POST   /order-items
GET    /order-items
GET    /order-items/{id}
PUT    /order-items/{id}
DELETE /order-items/{id}
</> Hibernate Features Used
One-to-One Mapping
One-to-Many Mapping
Many-to-One Mapping
Many-to-Many Mapping
Lazy Fetching
Cascade Operations
Orphan Removal
Soft Delete using @SQLDelete
@SQLRestriction
Database Indexing
Pagination with Spring Data JPA
</> Performance Optimizations
Database Indexing
Soft Delete
Lazy Loading
Pagination
DTO Pattern
ResponseEntity
Layered Architecture
</> API Testing
All APIs have been tested successfully using Postman.

</> Future Enhancements
JWT Authentication
Spring Security
Role-Based Authorization
Product Image Upload
Payment Gateway Integration
Order Tracking
Email Notifications
Dashboard Analytics
Frontend Integration (HTML, CSS, Bootstrap, JavaScript)
</> Author
Honeyraj Singh Thakur

Java Full Stack Developer
