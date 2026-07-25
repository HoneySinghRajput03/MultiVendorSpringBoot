package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.OrderDTO;
import com.ecommerce.multivendor.service.OrderService;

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
	public ResponseEntity<Page<OrderDTO>> getAllOrders(@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {

		return ResponseEntity.ok(service.getAllOrders(page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<OrderDTO> getOneOrder(@PathVariable Long id) {

		return ResponseEntity.ok(service.getOneOrder(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<OrderDTO> updateOrder(@PathVariable Long id, @RequestBody OrderDTO dto) {

		return ResponseEntity.ok(service.updateOrder(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteOrder(@PathVariable Long id) {

		service.deleteOrder(id);

		return ResponseEntity.ok("Order Deleted Successfully");
	}
}