package com.ecommerce.multivendor.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.ecommerce.multivendor.entity.Order;

public interface OrderRepository extends JpaRepository<Order, Long> {

	List<Order> findByCustomerId(Long customerId);

	/**
	 * Optimized JPQL JOIN FETCH query eliminating the N+1 problem when retrieving
	 * a customer's orders together with orderItems, products, and vendors in a single SQL query.
	 * Note: fetching c.customerProfile and c.vendor prevents extra selects for inverse @OneToOne fields on User.
	 */
	@Query("SELECT DISTINCT o FROM Order o "
			+ "LEFT JOIN FETCH o.customer c "
			+ "LEFT JOIN FETCH c.customerProfile "
			+ "LEFT JOIN FETCH c.vendor "
			+ "LEFT JOIN FETCH o.orderItems oi "
			+ "LEFT JOIN FETCH oi.product p "
			+ "LEFT JOIN FETCH p.vendor "
			+ "WHERE o.customer.id = :customerId "
			+ "ORDER BY o.orderDate DESC, o.id DESC")
	List<Order> findOrdersWithItemsByCustomerId(@Param("customerId") Long customerId);

	/**
	 * Step 1 of safe pagination with collection fetch joins: paginate only Order IDs in SQL
	 * to avoid Hibernate HHH90003004 in-memory pagination.
	 */
	@Query("SELECT o.id FROM Order o WHERE o.customer.id = :customerId ORDER BY o.orderDate DESC, o.id DESC")
	Page<Long> findOrderIdsByCustomerId(@Param("customerId") Long customerId, Pageable pageable);

	/**
	 * Step 2 of safe pagination: fetch full Order graphs for a single page of IDs.
	 */
	@Query("SELECT DISTINCT o FROM Order o "
			+ "LEFT JOIN FETCH o.customer c "
			+ "LEFT JOIN FETCH c.customerProfile "
			+ "LEFT JOIN FETCH c.vendor "
			+ "LEFT JOIN FETCH o.orderItems oi "
			+ "LEFT JOIN FETCH oi.product p "
			+ "LEFT JOIN FETCH p.vendor "
			+ "WHERE o.id IN :ids "
			+ "ORDER BY o.orderDate DESC, o.id DESC")
	List<Order> findOrdersWithItemsByIds(@Param("ids") List<Long> ids);

	@Query("SELECT DISTINCT o FROM Order o "
			+ "LEFT JOIN FETCH o.customer c "
			+ "LEFT JOIN FETCH c.customerProfile "
			+ "LEFT JOIN FETCH c.vendor "
			+ "LEFT JOIN FETCH o.orderItems oi "
			+ "LEFT JOIN FETCH oi.product p "
			+ "LEFT JOIN FETCH p.vendor "
			+ "WHERE o.id = :id")
	Optional<Order> findOrderWithItemsById(@Param("id") Long id);

	@Query("SELECT DISTINCT o FROM Order o "
			+ "LEFT JOIN FETCH o.customer c "
			+ "LEFT JOIN FETCH c.customerProfile "
			+ "LEFT JOIN FETCH c.vendor "
			+ "JOIN FETCH o.orderItems oi "
			+ "JOIN FETCH oi.product p "
			+ "WHERE p.vendor.id = :vendorId "
			+ "ORDER BY o.orderDate DESC, o.id DESC")
	List<Order> findOrdersByVendorId(@Param("vendorId") Long vendorId);

	@Query("SELECT o.id FROM Order o ORDER BY o.orderDate DESC, o.id DESC")
	Page<Long> findAllOrderIds(Pageable pageable);

}
