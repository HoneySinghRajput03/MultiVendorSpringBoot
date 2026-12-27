package com.ecommerce.multivendor.service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.OrderDTO;
import com.ecommerce.multivendor.dto.OrderItemDTO;
import com.ecommerce.multivendor.entity.Order;
import com.ecommerce.multivendor.entity.OrderItem;
import com.ecommerce.multivendor.entity.OrderStatus;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.entity.User;
import com.ecommerce.multivendor.repository.OrderRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import com.ecommerce.multivendor.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class OrderService {

	@Autowired
	private OrderRepository repo;

	@Autowired
	private UserRepository userRepo;

	@Autowired
	private ProductRepository productRepo;

	@Transactional
	public OrderDTO addOrder(OrderDTO dto) {
		Order order = new Order();
		order.setOrderDate(dto.getOrderDate() != null ? dto.getOrderDate() : LocalDate.now());
		order.setStatus(dto.getStatus() != null ? dto.getStatus() : OrderStatus.CONFIRMED);
		order.setTotalAmount(dto.getTotalAmount() != null ? dto.getTotalAmount() : 0.0);

		if (dto.getCustomerId() != null) {
			User customer = userRepo.findById(dto.getCustomerId())
					.orElseThrow(() -> new ResourceNotFoundException("Customer not found : " + dto.getCustomerId()));
			order.setCustomer(customer);
		}

		if (dto.getItems() != null && !dto.getItems().isEmpty()) {
			for (OrderItemDTO itemDTO : dto.getItems()) {
				Product product = productRepo.findById(itemDTO.getProductId())
						.orElseThrow(() -> new IllegalArgumentException(
								"Product does not exist or has been deleted : " + itemDTO.getProductId()));
				OrderItem item = new OrderItem();
				item.setProduct(product);
				item.setProductNameSnapshot(product.getProductName());
				item.setQuantity(itemDTO.getQuantity() != null ? itemDTO.getQuantity() : 1);
				item.setPrice(itemDTO.getPrice() != null ? itemDTO.getPrice() : product.getPrice());
				order.addOrderItem(item);
			}
			if (dto.getTotalAmount() == null) {
				order.recalculateTotal();
			}
		}

		Order saved = repo.save(order);
		return toDTO(saved);
	}

	/**
	 * Safe two-step pagination: Step 1 paginates IDs in SQL, Step 2 fetches full graphs via JOIN FETCH.
	 */
	@Transactional(readOnly = true)
	public Page<OrderDTO> getAllOrders(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		Page<Long> idPage = repo.findAllOrderIds(pageable);
		if (idPage.isEmpty()) {
			return Page.empty(pageable);
		}
		List<Order> fetched = repo.findOrdersWithItemsByIds(idPage.getContent());
		Map<Long, Order> orderMap = fetched.stream()
				.collect(Collectors.toMap(Order::getId, Function.identity()));
		List<OrderDTO> dtos = idPage.getContent().stream()
				.filter(orderMap::containsKey)
				.map(id -> toDTO(orderMap.get(id)))
				.toList();
		return new PageImpl<>(dtos, pageable, idPage.getTotalElements());
	}

	@Transactional(readOnly = true)
	@Cacheable(value = "orders", key = "#id")
	public OrderDTO getOneOrder(Long id) {
		Order order = repo.findOrderWithItemsById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order not found : " + id));
		return toDTO(order);
	}

	/**
	 * N+1 Optimized Order History: fetches customer's orders, items, products, and vendors
	 * in a single JPQL JOIN FETCH query.
	 */
	@Transactional(readOnly = true)
	public List<OrderDTO> getOrdersByCustomerOptimized(Long customerId) {
		return repo.findOrdersWithItemsByCustomerId(customerId).stream()
				.map(this::toDTO)
				.toList();
	}

	@Transactional(readOnly = true)
	public Page<OrderDTO> getOrdersByCustomerPaged(Long customerId, int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		Page<Long> idPage = repo.findOrderIdsByCustomerId(customerId, pageable);
		if (idPage.isEmpty()) {
			return Page.empty(pageable);
		}
		List<Order> fetched = repo.findOrdersWithItemsByIds(idPage.getContent());
		Map<Long, Order> orderMap = fetched.stream()
				.collect(Collectors.toMap(Order::getId, Function.identity()));
		List<OrderDTO> dtos = idPage.getContent().stream()
				.filter(orderMap::containsKey)
				.map(id -> toDTO(orderMap.get(id)))
				.toList();
		return new PageImpl<>(dtos, pageable, idPage.getTotalElements());
	}

	@Transactional
	@CachePut(value = "orders", key = "#id")
	public OrderDTO updateOrder(Long id, OrderDTO dto) {
		Order order = repo.findOrderWithItemsById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order not found : " + id));

		if (dto.getOrderDate() != null) {
			order.setOrderDate(dto.getOrderDate());
		}
		if (dto.getTotalAmount() != null) {
			order.setTotalAmount(dto.getTotalAmount());
		}
		if (dto.getStatus() != null) {
			order.setStatus(dto.getStatus());
		}
		if (dto.getCustomerId() != null) {
			User customer = userRepo.findById(dto.getCustomerId())
					.orElseThrow(() -> new ResourceNotFoundException("Customer not found : " + dto.getCustomerId()));
			order.setCustomer(customer);
		}

		Order updated = repo.save(order);
		return toDTO(updated);
	}

	@Transactional
	@CachePut(value = "orders", key = "#orderId")
	public OrderDTO addItemToOrder(Long orderId, OrderItemDTO dto) {
		Order order = repo.findOrderWithItemsById(orderId)
				.orElseThrow(() -> new ResourceNotFoundException("Order not found : " + orderId));
		Product product = productRepo.findById(dto.getProductId())
				.orElseThrow(() -> new IllegalArgumentException(
						"Product does not exist or has been deleted : " + dto.getProductId()));

		OrderItem item = new OrderItem();
		item.setProduct(product);
		item.setProductNameSnapshot(product.getProductName());
		item.setQuantity(dto.getQuantity());
		item.setPrice(dto.getPrice() != null ? dto.getPrice() : product.getPrice());

		order.addOrderItem(item);
		order.recalculateTotal();

		Order saved = repo.save(order);
		return toDTO(saved);
	}

	/**
	 * Demonstrates Hibernate orphanRemoval = true:
	 * Removing an OrderItem from Order.orderItems automatically deletes the orphaned record.
	 */
	@Transactional
	@CachePut(value = "orders", key = "#orderId")
	public OrderDTO removeItemFromOrder(Long orderId, Long itemId) {
		Order order = repo.findOrderWithItemsById(orderId)
				.orElseThrow(() -> new ResourceNotFoundException("Order not found : " + orderId));

		OrderItem target = order.getOrderItems().stream()
				.filter(item -> item.getId().equals(itemId))
				.findFirst()
				.orElseThrow(() -> new ResourceNotFoundException("Order item " + itemId + " not found in order " + orderId));

		order.removeOrderItem(target);
		order.recalculateTotal();

		Order saved = repo.save(order);
		return toDTO(saved);
	}

	@Transactional
	@CacheEvict(value = "orders", key = "#id")
	public void deleteOrder(Long id) {
		Order order = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order not found : " + id));
		repo.delete(order);
	}

	public OrderDTO toDTO(Order order) {
		OrderDTO dto = new OrderDTO();
		dto.setId(order.getId());
		dto.setOrderDate(order.getOrderDate());
		dto.setTotalAmount(order.getTotalAmount());
		dto.setStatus(order.getStatus());

		if (order.getCustomer() != null) {
			dto.setCustomerId(order.getCustomer().getId());
			try {
				dto.setCustomerName(order.getCustomer().getFirstName() + " " + order.getCustomer().getLastName());
			} catch (EntityNotFoundException ex) {
				dto.setCustomerName(null);
			}
		}

		if (order.getOrderItems() != null) {
			List<OrderItemDTO> itemDTOs = order.getOrderItems().stream()
					.map(this::toItemDTO)
					.toList();
			dto.setItems(itemDTOs);
		} else {
			dto.setItems(List.of());
		}

		return dto;
	}

	private OrderItemDTO toItemDTO(OrderItem item) {
		OrderItemDTO dto = new OrderItemDTO();
		dto.setId(item.getId());
		dto.setQuantity(item.getQuantity());
		dto.setPrice(item.getPrice());
		dto.setOrderId(item.getOrder() != null ? item.getOrder().getId() : null);

		if (item.getProduct() != null) {
			dto.setProductId(item.getProduct().getId());
			try {
				dto.setProductName(item.getProduct().getProductName());
				if (item.getProduct().getVendor() != null) {
					dto.setVendorId(item.getProduct().getVendor().getId());
					dto.setVendorName(item.getProduct().getVendor().getBusinessName());
				}
			} catch (EntityNotFoundException ex) {
				dto.setProductName(item.getProductNameSnapshot());
			}
		} else {
			dto.setProductName(item.getProductNameSnapshot());
		}

		if (dto.getProductName() == null) {
			dto.setProductName(item.getProductNameSnapshot());
		}
		return dto;
	}

}
