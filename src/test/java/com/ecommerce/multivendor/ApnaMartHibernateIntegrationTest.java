package com.ecommerce.multivendor;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.controller.HealthController;
import com.ecommerce.multivendor.dto.BulkProductResultDTO;
import com.ecommerce.multivendor.dto.CartDTO;
import com.ecommerce.multivendor.dto.OrderDTO;
import com.ecommerce.multivendor.dto.OrderItemDTO;
import com.ecommerce.multivendor.dto.ProductDTO;
import com.ecommerce.multivendor.dto.UserDTO;
import com.ecommerce.multivendor.dto.VendorDTO;
import com.ecommerce.multivendor.entity.Category;
import com.ecommerce.multivendor.entity.CustomerProfile;
import com.ecommerce.multivendor.entity.Order;
import com.ecommerce.multivendor.entity.OrderItem;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.entity.Vendor;
import com.ecommerce.multivendor.entity.VendorStatus;
import com.ecommerce.multivendor.repository.CartRepository;
import com.ecommerce.multivendor.repository.CategoryRepository;
import com.ecommerce.multivendor.repository.CustomerProfileRepository;
import com.ecommerce.multivendor.repository.OrderItemRepository;
import com.ecommerce.multivendor.repository.OrderRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import com.ecommerce.multivendor.repository.UserRepository;
import com.ecommerce.multivendor.repository.VendorRepository;
import com.ecommerce.multivendor.service.BulkProductService;
import com.ecommerce.multivendor.service.CartService;
import com.ecommerce.multivendor.service.OrderService;
import com.ecommerce.multivendor.service.ProductService;
import com.ecommerce.multivendor.service.UserService;
import com.ecommerce.multivendor.service.VendorService;

import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import jakarta.persistence.PersistenceContext;

@SpringBootTest
class ApnaMartHibernateIntegrationTest {

	@Autowired
	private UserRepository userRepo;
	@Autowired
	private CustomerProfileRepository profileRepo;
	@Autowired
	private CategoryRepository categoryRepo;
	@Autowired
	private VendorRepository vendorRepo;
	@Autowired
	private ProductRepository productRepo;
	@Autowired
	private CartRepository cartRepo;
	@Autowired
	private OrderRepository orderRepo;
	@Autowired
	private OrderItemRepository orderItemRepo;

	@Autowired
	private UserService userService;
	@Autowired
	private VendorService vendorService;
	@Autowired
	private ProductService productService;
	@Autowired
	private BulkProductService bulkProductService;
	@Autowired
	private CartService cartService;
	@Autowired
	private OrderService orderService;
	@Autowired
	private HealthController healthController;

	@Autowired
	private JdbcTemplate jdbcTemplate;
	@Autowired
	private EntityManagerFactory entityManagerFactory;
	@PersistenceContext
	private EntityManager entityManager;

	@BeforeEach
	void cleanDb() {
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

	private Category createCategory(String name) {
		Category cat = new Category();
		cat.setCategoryName(name);
		cat.setDescription(name + " description");
		return categoryRepo.save(cat);
	}

	private VendorDTO createVendor(String name, String email, Long userId) {
		VendorDTO dto = new VendorDTO();
		dto.setBusinessName(name);
		dto.setBusinessEmail(email);
		dto.setPhone("9999999999");
		dto.setUserId(userId);
		return vendorService.registerVendor(dto);
	}

	@Test
	@DisplayName("Health endpoint verifies UP status and database connectivity")
	void testHealthEndpoint() {
		ResponseEntity<Map<String, Object>> response = healthController.health();
		assertEquals(200, response.getStatusCode().value());
		assertEquals("UP", response.getBody().get("status"));
		assertEquals("UP", response.getBody().get("database"));
	}

	@Test
	@DisplayName("UserService never leaks plaintext password in API DTOs")
	void testUserPasswordNotExposed() {
		UserDTO input = new UserDTO();
		input.setFirstName("Aarav");
		input.setLastName("Sharma");
		input.setEmail("aarav@example.com");
		input.setPassword("secret123");
		input.setPhone("9876543210");

		UserDTO created = userService.addUser(input);
		assertNotNull(created.getId());
		assertNull(created.getPassword(), "Password must not be exposed in UserDTO response");

		UserDTO fetched = userService.getOneUser(created.getId());
		assertNull(fetched.getPassword());
	}

	@Test
	@DisplayName("Bidirectional relationships: User<->CustomerProfile, Category<->Product, Vendor<->Product")
	@Transactional
	void testEntityRelationships() {
		User user = new User();
		user.setFirstName("Priya");
		user.setLastName("Verma");
		user.setEmail("priya@example.com");
		user.setPassword("pass123");

		CustomerProfile profile = new CustomerProfile();
		profile.setAddress("12 MG Road");
		profile.setCity("Indore");
		profile.setState("MP");
		profile.setPincode("452001");
		user.setCustomerProfile(profile);

		User savedUser = userRepo.save(user);
		assertNotNull(savedUser.getCustomerProfile());
		assertEquals(savedUser.getId(), savedUser.getCustomerProfile().getUser().getId());

		Category cat = createCategory("Electronics");
		Vendor vendor = new Vendor();
		vendor.setBusinessName("TechHub");
		vendor.setBusinessEmail("techhub@example.com");
		vendor.setUser(savedUser);
		vendor = vendorRepo.save(vendor);

		Product product = new Product();
		product.setProductName("Laptop Pro");
		product.setPrice(75000.0);
		product.setStock(10);
		cat.addProduct(product);
		vendor.addProduct(product);

		Product savedProduct = productRepo.save(product);
		assertEquals(cat.getId(), savedProduct.getCategory().getId());
		assertEquals(vendor.getId(), savedProduct.getVendor().getId());
	}

	@Test
	@DisplayName("Cart deletion must NOT soft-delete catalog Products")
	void testCartDeleteDoesNotDeleteProduct() {
		Category cat = createCategory("Watches");
		ProductDTO prod = new ProductDTO();
		prod.setProductName("Chronograph Watch");
		prod.setPrice(12000.0);
		prod.setStock(5);
		prod.setCategoryId(cat.getId());
		ProductDTO savedProd = productService.addProduct(prod);

		CartDTO cart = new CartDTO();
		cart.setQuantity(2);
		cart.setProductIds(List.of(savedProd.getId()));
		CartDTO savedCart = cartService.addCart(cart);

		cartService.deleteCart(savedCart.getId());

		assertTrue(productRepo.findById(savedProd.getId()).isPresent(),
				"Product must remain active after Cart is deleted");
	}

	@Test
	@DisplayName("Product soft delete, inactive listing, cart/order guard, restore, and historical order snapshot")
	void testSoftDeleteAndRestore() {
		Category cat = createCategory("Audio");
		UserDTO user = new UserDTO();
		user.setFirstName("Rohan");
		user.setLastName("Mehta");
		user.setEmail("rohan@example.com");
		user.setPassword("pass");
		UserDTO savedUser = userService.addUser(user);

		ProductDTO prod = new ProductDTO();
		prod.setProductName("Studio Headphones");
		prod.setPrice(8999.0);
		prod.setStock(20);
		prod.setCategoryId(cat.getId());
		ProductDTO savedProd = productService.addProduct(prod);

		// Create historical order referencing the product
		OrderItemDTO itemDTO = new OrderItemDTO();
		itemDTO.setProductId(savedProd.getId());
		itemDTO.setQuantity(2);
		itemDTO.setPrice(8999.0);

		OrderDTO orderDTO = new OrderDTO();
		orderDTO.setOrderDate(LocalDate.now());
		orderDTO.setCustomerId(savedUser.getId());
		orderDTO.setItems(List.of(itemDTO));
		OrderDTO createdOrder = orderService.addOrder(orderDTO);

		// Soft delete product
		productService.deleteProduct(savedProd.getId());

		// Excluded from normal listings
		assertTrue(productRepo.findById(savedProd.getId()).isEmpty());
		assertEquals(0, productService.getAllProducts(0, 10).getTotalElements());

		// Visible to admin inactive endpoint
		Page<ProductDTO> inactive = productService.getInactiveProducts(0, 10);
		assertEquals(1, inactive.getTotalElements());
		assertEquals(savedProd.getId(), inactive.getContent().get(0).getId());
		assertEquals(true, inactive.getContent().get(0).getDeleted());

		// Prevent deleted product from being added to new cart or order
		CartDTO cartReq = new CartDTO();
		cartReq.setQuantity(1);
		cartReq.setProductIds(List.of(savedProd.getId()));
		assertThrows(IllegalArgumentException.class, () -> cartService.addCart(cartReq));

		OrderDTO badOrder = new OrderDTO();
		badOrder.setCustomerId(savedUser.getId());
		badOrder.setItems(List.of(itemDTO));
		assertThrows(IllegalArgumentException.class, () -> orderService.addOrder(badOrder));

		// Historical order record remains readable with productNameSnapshot!
		OrderDTO historicOrder = orderService.getOneOrder(createdOrder.getId());
		assertEquals(1, historicOrder.getItems().size());
		assertEquals("Studio Headphones", historicOrder.getItems().get(0).getProductName());

		// Restore product
		ProductDTO restored = productService.restoreProduct(savedProd.getId());
		assertEquals(false, restored.getDeleted());
		assertTrue(productRepo.findById(savedProd.getId()).isPresent());
		assertEquals(0, productService.getInactiveProducts(0, 10).getTotalElements());
	}

	@Test
	@DisplayName("Orphan removal deletes removed OrderItem and recalculates Order total")
	void testOrderItemOrphanRemoval() {
		Category cat = createCategory("Accessories");
		ProductDTO p1 = new ProductDTO();
		p1.setProductName("Leather Belt");
		p1.setPrice(1500.0);
		p1.setStock(50);
		p1.setCategoryId(cat.getId());
		ProductDTO savedP1 = productService.addProduct(p1);

		ProductDTO p2 = new ProductDTO();
		p2.setProductName("Silk Tie");
		p2.setPrice(1000.0);
		p2.setStock(50);
		p2.setCategoryId(cat.getId());
		ProductDTO savedP2 = productService.addProduct(p2);

		OrderItemDTO i1 = new OrderItemDTO();
		i1.setProductId(savedP1.getId());
		i1.setQuantity(2);
		i1.setPrice(1500.0);

		OrderItemDTO i2 = new OrderItemDTO();
		i2.setProductId(savedP2.getId());
		i2.setQuantity(1);
		i2.setPrice(1000.0);

		OrderDTO orderReq = new OrderDTO();
		orderReq.setOrderDate(LocalDate.now());
		orderReq.setItems(List.of(i1, i2));

		OrderDTO created = orderService.addOrder(orderReq);
		assertEquals(2, created.getItems().size());
		assertEquals(4000.0, created.getTotalAmount(), 0.001);

		Long removedItemId = created.getItems().get(0).getId();
		Long keptItemId = created.getItems().get(1).getId();

		// Remove one item through Order aggregate helper -> triggers orphanRemoval = true
		OrderDTO afterRemoval = orderService.removeItemFromOrder(created.getId(), removedItemId);
		assertEquals(1, afterRemoval.getItems().size());
		assertEquals(keptItemId, afterRemoval.getItems().get(0).getId());
		assertEquals(1000.0, afterRemoval.getTotalAmount(), 0.001);

		// Verify removed item is gone from active queries and marked deleted in raw DB
		assertTrue(orderItemRepo.findById(removedItemId).isEmpty());
		assertTrue(orderItemRepo.findById(keptItemId).isPresent());
	}

	@Test
	@DisplayName("Hibernate batch processing inserts 10,000 products cleanly with flush/clear")
	void testBulkInsert10000ProductsAndUpdates() {
		Category cat = createCategory("BulkCatalog");
		VendorDTO vendor = createVendor("MegaSeller", "mega@example.com", null);

		int targetCount = 10_000;
		List<ProductDTO> batch = new ArrayList<>(targetCount + 1);
		for (int i = 1; i <= targetCount; i++) {
			ProductDTO dto = new ProductDTO();
			dto.setProductName("Bulk Product " + i);
			dto.setPrice(100.0 + (i % 500));
			dto.setStock(25);
			dto.setCategoryId(cat.getId());
			dto.setVendorId(vendor.getId());
			batch.add(dto);
		}
		// Add 1 invalid row to verify failedCount reporting
		ProductDTO invalid = new ProductDTO();
		invalid.setProductName("");
		invalid.setPrice(-10.0);
		invalid.setCategoryId(cat.getId());
		batch.add(invalid);

		BulkProductResultDTO insertResult = bulkProductService.bulkInsertProducts(batch);
		assertEquals(targetCount + 1, insertResult.getTotalRequested());
		assertEquals(targetCount, insertResult.getSuccessCount());
		assertEquals(1, insertResult.getFailedCount());
		assertEquals(50, insertResult.getBatchSize());
		assertEquals(targetCount, productRepo.count());

		// Bulk update first 150 products
		List<ProductDTO> samplePage = productService.getAllProducts(0, 150).getContent();
		for (ProductDTO p : samplePage) {
			p.setStock(99);
		}
		BulkProductResultDTO updateResult = bulkProductService.bulkUpdateProducts(samplePage);
		assertEquals(150, updateResult.getSuccessCount());
		assertEquals(0, updateResult.getFailedCount());
	}

	@Test
	@DisplayName("N+1 query optimization: JPQL JOIN FETCH retrieves orders, items, products, and vendors in 1 SQL query")
	@Transactional
	void testNPlusOneOptimizationJoinFetch() {
		User user = new User();
		user.setFirstName("Neha");
		user.setLastName("Kapoor");
		user.setEmail("neha@example.com");
		user.setPassword("pass");
		user = userRepo.save(user);

		Category cat = createCategory("Fashion");
		Vendor vendor = new Vendor();
		vendor.setBusinessName("Atelier House");
		vendor.setBusinessEmail("atelier@example.com");
		vendor = vendorRepo.save(vendor);

		List<Product> products = new ArrayList<>();
		for (int i = 1; i <= 5; i++) {
			Product p = new Product();
			p.setProductName("Item " + i);
			p.setPrice(500.0 * i);
			p.setStock(100);
			p.setCategory(cat);
			vendor.addProduct(p);
			products.add(productRepo.save(p));
		}

		// Create 5 orders, each with 3 distinct items
		for (int o = 0; o < 5; o++) {
			Order order = new Order();
			order.setOrderDate(LocalDate.now().minusDays(o));
			order.setCustomer(user);
			for (int j = 0; j < 3; j++) {
				Product p = products.get((o + j) % products.size());
				OrderItem item = new OrderItem();
				item.setProduct(p);
				item.setProductNameSnapshot(p.getProductName());
				item.setQuantity(1);
				item.setPrice(p.getPrice());
				order.addOrderItem(item);
			}
			order.recalculateTotal();
			orderRepo.save(order);
		}

		entityManager.flush();
		entityManager.clear();

		SessionFactory sf = entityManagerFactory.unwrap(SessionFactory.class);
		Statistics stats = sf.getStatistics();
		boolean prevEnabled = stats.isStatisticsEnabled();
		stats.setStatisticsEnabled(true);
		stats.clear();

		try {
			List<Order> optimizedOrders = orderRepo.findOrdersWithItemsByCustomerId(user.getId());
			assertEquals(5, optimizedOrders.size());
			int totalItems = 0;
			for (Order o : optimizedOrders) {
				for (OrderItem oi : o.getOrderItems()) {
					assertNotNull(oi.getProduct().getProductName());
					assertNotNull(oi.getProduct().getVendor().getBusinessName());
					totalItems++;
				}
			}
			assertEquals(15, totalItems);
			assertEquals(1L, stats.getPrepareStatementCount(),
					"JOIN FETCH must retrieve all orders, items, products, and vendors in exactly 1 SQL query");
		} finally {
			stats.setStatisticsEnabled(prevEnabled);
		}
	}

	@Test
	@DisplayName("Vendor and Admin workflows: vendor status suspension blocks new products")
	void testVendorAndAdminWorkflow() {
		Category cat = createCategory("Home");
		VendorDTO vendor = createVendor("Casa Decor", "casa@example.com", null);

		ProductDTO p = new ProductDTO();
		p.setProductName("Ceramic Vase");
		p.setPrice(2499.0);
		p.setStock(12);
		p.setCategoryId(cat.getId());
		ProductDTO created = vendorService.addVendorProduct(vendor.getId(), p);
		assertEquals(vendor.getId(), created.getVendorId());

		// Vendor inventory update
		ProductDTO updatedInv = vendorService.updateVendorProductInventory(vendor.getId(), created.getId(), 30, 2999.0);
		assertEquals(30, updatedInv.getStock());
		assertEquals(2999.0, updatedInv.getPrice(), 0.001);

		// Vendor orders lookup
		OrderItemDTO item = new OrderItemDTO();
		item.setProductId(created.getId());
		item.setQuantity(1);
		item.setPrice(2999.0);
		OrderDTO orderReq = new OrderDTO();
		orderReq.setItems(List.of(item));
		orderService.addOrder(orderReq);

		List<OrderDTO> vendorOrders = vendorService.getVendorOrders(vendor.getId());
		assertEquals(1, vendorOrders.size());

		// Admin suspends vendor
		VendorDTO suspended = vendorService.updateVendorStatus(vendor.getId(), VendorStatus.SUSPENDED);
		assertEquals(VendorStatus.SUSPENDED, suspended.getStatus());

		assertThrows(IllegalStateException.class, () -> vendorService.addVendorProduct(vendor.getId(), p));
	}
}
