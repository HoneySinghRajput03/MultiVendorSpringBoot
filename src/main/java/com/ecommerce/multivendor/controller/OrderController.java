package com.ecommerce.multivendor.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.OrderDTO;
import com.ecommerce.multivendor.dto.OrderItemDTO;
import com.ecommerce.multivendor.service.OrderService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/orders")
public class OrderController {

	@Autowired
	private OrderService service;

	@PostMapping
	public ResponseEntity<OrderDTO> addOrder(@RequestBody OrderDTO dto) {
		return ResponseEntity.ok(service.addOrder(dto));
	}

	@GetMapping
	public ResponseEntity<Page<OrderDTO>> getAllOrders(
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {
		return ResponseEntity.ok(service.getAllOrders(page, size));
	}

	@GetMapping("/customer/{customerId}")
	public ResponseEntity<List<OrderDTO>> getOrdersByCustomer(@PathVariable Long customerId) {
		return ResponseEntity.ok(service.getOrdersByCustomerOptimized(customerId));
	}

	@GetMapping("/customer/{customerId}/paged")
	public ResponseEntity<Page<OrderDTO>> getOrdersByCustomerPaged(
			@PathVariable Long customerId,
			@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		return ResponseEntity.ok(service.getOrdersByCustomerPaged(customerId, page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<OrderDTO> getOneOrder(@PathVariable Long id) {
		return ResponseEntity.ok(service.getOneOrder(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<OrderDTO> updateOrder(@PathVariable Long id, @RequestBody OrderDTO dto) {
		return ResponseEntity.ok(service.updateOrder(id, dto));
	}

	@PostMapping("/{orderId}/items")
	public ResponseEntity<OrderDTO> addItemToOrder(
			@PathVariable Long orderId,
			@Valid @RequestBody OrderItemDTO dto) {
		return ResponseEntity.ok(service.addItemToOrder(orderId, dto));
	}

	@DeleteMapping("/{orderId}/items/{itemId}")
	public ResponseEntity<OrderDTO> removeItemFromOrder(
			@PathVariable Long orderId,
			@PathVariable Long itemId) {
		return ResponseEntity.ok(service.removeItemFromOrder(orderId, itemId));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteOrder(@PathVariable Long id) {
		service.deleteOrder(id);
		return ResponseEntity.ok("Order Deleted Successfully");
	}
}
