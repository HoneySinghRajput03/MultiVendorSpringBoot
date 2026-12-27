package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ecommerce.multivendor.config.ResourceNotFoundException;
import com.ecommerce.multivendor.dto.OrderItemDTO;
import com.ecommerce.multivendor.entity.Order;
import com.ecommerce.multivendor.entity.OrderItem;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.repository.OrderItemRepository;
import com.ecommerce.multivendor.repository.OrderRepository;
import com.ecommerce.multivendor.repository.ProductRepository;

import jakarta.persistence.EntityNotFoundException;

@Service
public class OrderItemService {

	@Autowired
	private OrderItemRepository repo;

	@Autowired
	private OrderRepository orderRepo;

	@Autowired
	private ProductRepository productRepo;

	@Transactional
	@CacheEvict(value = "orders", key = "#dto.orderId", condition = "#dto.orderId != null")
	public OrderItemDTO addOrderItem(OrderItemDTO dto) {
		Order order = orderRepo.findById(dto.getOrderId())
				.orElseThrow(() -> new ResourceNotFoundException("Order not found : " + dto.getOrderId()));

		Product product = productRepo.findById(dto.getProductId())
				.orElseThrow(() -> new IllegalArgumentException(
						"Product does not exist or has been deleted : " + dto.getProductId()));

		OrderItem item = new OrderItem();
		item.setQuantity(dto.getQuantity());
		item.setPrice(dto.getPrice() != null ? dto.getPrice() : product.getPrice());
		item.setProduct(product);
		item.setProductNameSnapshot(product.getProductName());

		order.addOrderItem(item);
		OrderItem saved = repo.save(item);
		return toDTO(saved);
	}

	@Transactional(readOnly = true)
	public Page<OrderItemDTO> getAllOrderItems(int page, int size) {
		Pageable pageable = PageRequest.of(page, size);
		return repo.findAll(pageable).map(this::toDTO);
	}

	@Transactional(readOnly = true)
	@Cacheable(value = "orderItems", key = "#id")
	public OrderItemDTO getOneOrderItem(Long id) {
		OrderItem item = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order Item not found : " + id));
		return toDTO(item);
	}

	@Transactional
	@CachePut(value = "orderItems", key = "#id")
	public OrderItemDTO updateOrderItem(Long id, OrderItemDTO dto) {
		OrderItem item = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order Item not found : " + id));

		Order order = orderRepo.findById(dto.getOrderId())
				.orElseThrow(() -> new ResourceNotFoundException("Order not found : " + dto.getOrderId()));

		Product product = productRepo.findById(dto.getProductId())
				.orElseThrow(() -> new IllegalArgumentException(
						"Product does not exist or has been deleted : " + dto.getProductId()));

		item.setQuantity(dto.getQuantity());
		item.setPrice(dto.getPrice());
		item.setOrder(order);
		item.setProduct(product);
		item.setProductNameSnapshot(product.getProductName());

		OrderItem updated = repo.save(item);
		return toDTO(updated);
	}

	@Transactional
	@CacheEvict(value = { "orderItems", "orders" }, allEntries = true)
	public void deleteOrderItem(Long id) {
		OrderItem item = repo.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order Item not found : " + id));

		Order order = item.getOrder();
		if (order != null) {
			order.removeOrderItem(item);
			order.recalculateTotal();
			orderRepo.save(order);
		} else {
			repo.delete(item);
		}
	}

	private OrderItemDTO toDTO(OrderItem item) {
		OrderItemDTO dto = new OrderItemDTO();
		dto.setId(item.getId());
		dto.setQuantity(item.getQuantity());
		dto.setPrice(item.getPrice());
		dto.setOrderId(item.getOrder() != null ? item.getOrder().getId() : null);

		if (item.getProduct() != null) {
			dto.setProductId(item.getProduct().getId());
			try {
				dto.setProductName(item.getProduct().getProductName());
			} catch (EntityNotFoundException ex) {
				dto.setProductName(item.getProductNameSnapshot());
			}
		} else {
			dto.setProductName(item.getProductNameSnapshot());
		}
		return dto;
	}
}
