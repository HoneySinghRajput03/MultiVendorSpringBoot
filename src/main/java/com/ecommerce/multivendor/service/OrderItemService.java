package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.ecommerce.multivendor.dto.OrderItemDTO;
import com.ecommerce.multivendor.entity.Order;
import com.ecommerce.multivendor.entity.OrderItem;
import com.ecommerce.multivendor.entity.Product;
import com.ecommerce.multivendor.repository.OrderItemRepository;
import com.ecommerce.multivendor.repository.OrderRepository;
import com.ecommerce.multivendor.repository.ProductRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;

@Service
public class OrderItemService {

	@Autowired
	private OrderItemRepository repo;

	@Autowired
	private OrderRepository orderRepo;

	@Autowired
	private ProductRepository productRepo;

	public OrderItemDTO addOrderItem(OrderItemDTO dto) {

		Order order = orderRepo.findById(dto.getOrderId())
				.orElseThrow(() -> new RuntimeException("Order not found : " + dto.getOrderId()));

		Product product = productRepo.findById(dto.getProductId())
				.orElseThrow(() -> new RuntimeException("Product not found : " + dto.getProductId()));

		OrderItem item = new OrderItem();

		item.setQuantity(dto.getQuantity());
		item.setPrice(dto.getPrice());
		item.setOrder(order);
		item.setProduct(product);

		OrderItem saved = repo.save(item);

		OrderItemDTO response = new OrderItemDTO();

		response.setId(saved.getId());
		response.setQuantity(saved.getQuantity());
		response.setPrice(saved.getPrice());
		response.setOrderId(saved.getOrder().getId());
		response.setProductId(saved.getProduct().getId());

		return response;
	}

	public Page<OrderItemDTO> getAllOrderItems(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		return repo.findAll(pageable).map(item -> {

			OrderItemDTO dto = new OrderItemDTO();

			dto.setId(item.getId());
			dto.setQuantity(item.getQuantity());
			dto.setPrice(item.getPrice());
			dto.setOrderId(item.getOrder().getId());
			dto.setProductId(item.getProduct().getId());

			return dto;
		});
	}

	@Cacheable(value = "orderItems", key = "#id")
	public OrderItemDTO getOneOrderItem(Long id) {

		OrderItem item = repo.findById(id).orElseThrow(() -> new RuntimeException("Order Item not found : " + id));

		OrderItemDTO dto = new OrderItemDTO();

		dto.setId(item.getId());
		dto.setQuantity(item.getQuantity());
		dto.setPrice(item.getPrice());
		dto.setOrderId(item.getOrder().getId());
		dto.setProductId(item.getProduct().getId());

		return dto;
	}

	@CachePut(value = "orderItems", key = "#id")
	public OrderItemDTO updateOrderItem(Long id, OrderItemDTO dto) {

		OrderItem item = repo.findById(id).orElseThrow(() -> new RuntimeException("Order Item not found : " + id));

		Order order = orderRepo.findById(dto.getOrderId())
				.orElseThrow(() -> new RuntimeException("Order not found : " + dto.getOrderId()));

		Product product = productRepo.findById(dto.getProductId())
				.orElseThrow(() -> new RuntimeException("Product not found : " + dto.getProductId()));

		item.setQuantity(dto.getQuantity());
		item.setPrice(dto.getPrice());
		item.setOrder(order);
		item.setProduct(product);

		OrderItem updated = repo.save(item);

		OrderItemDTO response = new OrderItemDTO();

		response.setId(updated.getId());
		response.setQuantity(updated.getQuantity());
		response.setPrice(updated.getPrice());
		response.setOrderId(updated.getOrder().getId());
		response.setProductId(updated.getProduct().getId());

		return response;
	}

	@CacheEvict(value = "orderItems", key = "#id")
	public void deleteOrderItem(Long id) {

		OrderItem item = repo.findById(id).orElseThrow(() -> new RuntimeException("Order Item not found : " + id));

		repo.delete(item);
	}
}