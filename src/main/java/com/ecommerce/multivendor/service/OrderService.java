package com.ecommerce.multivendor.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.ecommerce.multivendor.dto.OrderDTO;
import com.ecommerce.multivendor.entity.Order;
import com.ecommerce.multivendor.repository.OrderRepository;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.cache.annotation.Cacheable;

@Service
public class OrderService {

	@Autowired
	private OrderRepository repo;

	public OrderDTO addOrder(OrderDTO dto) {

		Order order = new Order();

		order.setOrderDate(dto.getOrderDate());
		order.setTotalAmount(dto.getTotalAmount());

		Order saved = repo.save(order);

		OrderDTO response = new OrderDTO();

		response.setId(saved.getId());
		response.setOrderDate(saved.getOrderDate());
		response.setTotalAmount(saved.getTotalAmount());

		return response;
	}

	public Page<OrderDTO> getAllOrders(int page, int size) {

		Pageable pageable = PageRequest.of(page, size);

		Page<Order> orders = repo.findAll(pageable);

		return orders.map(order -> {

			OrderDTO dto = new OrderDTO();

			dto.setId(order.getId());
			dto.setOrderDate(order.getOrderDate());
			dto.setTotalAmount(order.getTotalAmount());

			return dto;
		});
	}

	@Cacheable(value = "orders", key = "#id")
	public OrderDTO getOneOrder(Long id) {

		Order order = repo.findById(id).orElseThrow(() -> new RuntimeException("Order not found : " + id));

		OrderDTO dto = new OrderDTO();

		dto.setId(order.getId());
		dto.setOrderDate(order.getOrderDate());
		dto.setTotalAmount(order.getTotalAmount());

		return dto;
	}

	@CachePut(value = "orders", key = "#id")
	public OrderDTO updateOrder(Long id, OrderDTO dto) {

		Order order = repo.findById(id).orElseThrow(() -> new RuntimeException("Order not found : " + id));

		order.setOrderDate(dto.getOrderDate());
		order.setTotalAmount(dto.getTotalAmount());

		Order updated = repo.save(order);

		OrderDTO response = new OrderDTO();

		response.setId(updated.getId());
		response.setOrderDate(updated.getOrderDate());
		response.setTotalAmount(updated.getTotalAmount());

		return response;
	}

	@CacheEvict(value = "orders", key = "#id")
	public void deleteOrder(Long id) {

		Order order = repo.findById(id).orElseThrow(() -> new RuntimeException("Order not found : " + id));

		repo.delete(order);
	}

}