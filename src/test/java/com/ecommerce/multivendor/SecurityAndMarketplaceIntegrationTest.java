package com.ecommerce.multivendor;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.ecommerce.multivendor.config.JwtService;
import com.ecommerce.multivendor.dto.AnalyticsDTO;
import com.ecommerce.multivendor.dto.AuthResponse;
import com.ecommerce.multivendor.dto.LoginRequest;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.dto.RegisterRequest;
import com.ecommerce.multivendor.dto.WishlistDTO;
import com.ecommerce.multivendor.entity.Category;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.entity.UserRole;
import com.ecommerce.multivendor.repository.CategoryRepository;
import com.ecommerce.multivendor.repository.UserRepository;
import com.ecommerce.multivendor.service.AnalyticsService;
import com.ecommerce.multivendor.service.AuthService;
import com.ecommerce.multivendor.service.ProductService;
import com.ecommerce.multivendor.service.WishlistService;

@SpringBootTest
class SecurityAndMarketplaceIntegrationTest {

	@Autowired
	private AuthService authService;
	@Autowired
	private WishlistService wishlistService;
	@Autowired
	private ProductService productService;
	@Autowired
	private AnalyticsService analyticsService;
	@Autowired
	private CategoryRepository categoryRepo;
	@Autowired
	private UserRepository userRepo;
	@Autowired
	private PasswordEncoder passwordEncoder;
	@Autowired
	private JwtService jwtService;
	@Autowired
	private JdbcTemplate jdbcTemplate;

	@BeforeEach
	void cleanDb() {
		jdbcTemplate.execute("DELETE FROM wishlist_items");
		jdbcTemplate.execute("DELETE FROM cart_products");
		jdbcTemplate.execute("DELETE FROM order_item");
		jdbcTemplate.execute("DELETE FROM orders");
		jdbcTemplate.execute("DELETE FROM cart");
		jdbcTemplate.execute("DELETE FROM product");
		jdbcTemplate.execute("DELETE FROM vendors");
		jdbcTemplate.execute("DELETE FROM customer_profile");
		jdbcTemplate.execute("DELETE FROM category");
		jdbcTemplate.execute("DELETE FROM users");
	}

	@Test
	@DisplayName("Auth registers with BCrypt, rejects ADMIN self-registration, and validates JWT")
	void testAuthRegisterLoginAndJwt() {
		// Reject ADMIN self-registration
		RegisterRequest adminAttempt = new RegisterRequest();
		adminAttempt.setFirstName("Hacker");
		adminAttempt.setLastName("User");
		adminAttempt.setEmail("hacker@example.com");
		adminAttempt.setPassword("password123");
		adminAttempt.setRole(UserRole.ADMIN);
		assertThrows(IllegalArgumentException.class, () -> authService.register(adminAttempt));

		// Valid registration
		RegisterRequest reg = new RegisterRequest();
		reg.setFirstName("Ananya");
		reg.setLastName("Patel");
		reg.setEmail("ananya@example.com");
		reg.setPassword("SecurePass1!");
		reg.setRole(UserRole.CUSTOMER);

		AuthResponse regRes = authService.register(reg);
		assertNotNull(regRes.getToken());
		assertEquals(UserRole.CUSTOMER, regRes.getUser().getRole());
		assertNull(regRes.getUser().getPassword());

		// Password stored hashed with BCrypt
		User dbUser = userRepo.findByEmail("ananya@example.com").orElseThrow();
		assertNotEquals("SecurePass1!", dbUser.getPassword());
		assertTrue(passwordEncoder.matches("SecurePass1!", dbUser.getPassword()));

		// Valid JWT parses cleanly
		var claims = jwtService.parseAndValidate(regRes.getToken());
		assertNotNull(claims);
		assertEquals("ananya@example.com", claims.get("sub"));
		assertEquals("CUSTOMER", claims.get("role"));

		// Wrong password fails
		LoginRequest badLogin = new LoginRequest();
		badLogin.setEmail("ananya@example.com");
		badLogin.setPassword("wrong");
		assertThrows(IllegalArgumentException.class, () -> authService.login(badLogin));

		// Correct login succeeds
		LoginRequest goodLogin = new LoginRequest();
		goodLogin.setEmail("ananya@example.com");
		goodLogin.setPassword("SecurePass1!");
		AuthResponse loginRes = authService.login(goodLogin);
		assertNotNull(loginRes.getToken());
	}

	@Test
	@DisplayName("Wishlist add/list/remove and Product server-side filtering + sorting")
	void testWishlistAndProductFilter() {
		RegisterRequest reg = new RegisterRequest();
		reg.setFirstName("Kabir");
		reg.setLastName("Rao");
		reg.setEmail("kabir@example.com");
		reg.setPassword("Pass1234");
		authService.register(reg);

		Category c1 = new Category();
		c1.setCategoryName("Watches");
		c1 = categoryRepo.save(c1);

		Category c2 = new Category();
		c2.setCategoryName("Laptops");
		c2 = categoryRepo.save(c2);

		ProductDTO p1 = new ProductDTO();
		p1.setProductName("Classic Watch");
		p1.setPrice(5000.0);
		p1.setStock(3);
		p1.setCategoryId(c1.getId());
		ProductDTO s1 = productService.addProduct(p1);

		ProductDTO p2 = new ProductDTO();
		p2.setProductName("Pro Laptop");
		p2.setPrice(95000.0);
		p2.setStock(10);
		p2.setCategoryId(c2.getId());
		ProductDTO s2 = productService.addProduct(p2);

		// Filter by category and price
		Page<ProductDTO> filtered = productService.filterProducts(c1.getId(), 1000.0, 10000.0, null, "price_asc", 0, 10);
		assertEquals(1, filtered.getTotalElements());
		assertEquals(s1.getId(), filtered.getContent().get(0).getId());

		// Sort desc
		Page<ProductDTO> sorted = productService.filterProducts(null, null, null, null, "price_desc", 0, 10);
		assertEquals(s2.getId(), sorted.getContent().get(0).getId());

		// Wishlist CRUD
		WishlistDTO added = wishlistService.addToWishlist("kabir@example.com", s1.getId());
		assertEquals(s1.getId(), added.getProductId());

		List<WishlistDTO> list = wishlistService.getWishlistForUser("kabir@example.com");
		assertEquals(1, list.size());

		wishlistService.removeFromWishlist("kabir@example.com", s1.getId());
		assertEquals(0, wishlistService.getWishlistForUser("kabir@example.com").size());

		// Admin analytics real counts
		AnalyticsDTO analytics = analyticsService.getAdminAnalytics();
		assertEquals(1L, analytics.getTotalUsers());
		assertEquals(2L, analytics.getActiveProducts());
		assertEquals(1L, analytics.getLowStockProducts());
		assertEquals(2L, analytics.getTotalCategories());
	}
}
