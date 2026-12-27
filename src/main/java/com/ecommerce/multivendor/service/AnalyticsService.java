package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.dto.AnalyticsDTO;
import com.ecommerce.multivendor.repository.CategoryRepository;
import com.ecommerce.multivendor.repository.OrderRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import com.ecommerce.multivendor.repository.UserRepository;
import com.ecommerce.multivendor.repository.VendorRepository;

@Service
public class AnalyticsService {

	@Autowired
	private UserRepository userRepo;
	@Autowired
	private VendorRepository vendorRepo;
	@Autowired
	private ProductRepository productRepo;
	@Autowired
	private CategoryRepository categoryRepo;
	@Autowired
	private OrderRepository orderRepo;
	@Autowired
	private JdbcTemplate jdbcTemplate;

	@Transactional(readOnly = true)
	public AnalyticsDTO getAdminAnalytics() {
		long users = userRepo.count();
		long vendors = vendorRepo.count();
		long activeProducts = productRepo.count();
		long inactiveProducts = productRepo.countInactiveProducts();
		long categories = categoryRepo.count();
		long orders = orderRepo.count();

		Long lowStock = jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM product WHERE is_deleted = false AND stock <= 5", Long.class);
		Double revenue = jdbcTemplate.queryForObject(
				"SELECT COALESCE(SUM(total_amount), 0) FROM orders WHERE is_deleted = false", Double.class);

		return new AnalyticsDTO(
				users,
				vendors,
				activeProducts,
				inactiveProducts,
				lowStock != null ? lowStock : 0L,
				categories,
				orders,
				revenue != null ? revenue : 0.0
		);
	}

	@Transactional(readOnly = true)
	public AnalyticsDTO getVendorAnalytics(Long vendorId) {
		Long activeProducts = jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM product WHERE vendor_id = ? AND is_deleted = false",
				Long.class, vendorId);
		Long inactiveProducts = jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM product WHERE vendor_id = ? AND is_deleted = true",
				Long.class, vendorId);
		Long lowStock = jdbcTemplate.queryForObject(
				"SELECT COUNT(*) FROM product WHERE vendor_id = ? AND is_deleted = false AND stock <= 5",
				Long.class, vendorId);
		Long vendorOrders = jdbcTemplate.queryForObject(
				"SELECT COUNT(DISTINCT oi.order_id) FROM order_item oi "
						+ "JOIN product p ON p.id = oi.product_id "
						+ "WHERE p.vendor_id = ? AND oi.is_deleted = false",
				Long.class, vendorId);
		Double vendorRevenue = jdbcTemplate.queryForObject(
				"SELECT COALESCE(SUM(oi.price * oi.quantity), 0) FROM order_item oi "
						+ "JOIN product p ON p.id = oi.product_id "
						+ "WHERE p.vendor_id = ? AND oi.is_deleted = false",
				Double.class, vendorId);

		return new AnalyticsDTO(
				0L,
				1L,
				activeProducts != null ? activeProducts : 0L,
				inactiveProducts != null ? inactiveProducts : 0L,
				lowStock != null ? lowStock : 0L,
				0L,
				vendorOrders != null ? vendorOrders : 0L,
				vendorRevenue != null ? vendorRevenue : 0.0
		);
	}
}
