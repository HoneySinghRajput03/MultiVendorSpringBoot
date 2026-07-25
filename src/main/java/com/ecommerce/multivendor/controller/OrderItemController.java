package com.ecommerce.multivendor.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.ecommerce.multivendor.dto.OrderItemDTO;
import com.ecommerce.multivendor.service.OrderItemService;

@RestController
@RequestMapping("/orderItems")
public class OrderItemController {

	@Autowired
	private OrderItemService service;

	@PostMapping
	public ResponseEntity<OrderItemDTO> addOrderItem(@RequestBody OrderItemDTO dto) {

		return ResponseEntity.ok(service.addOrderItem(dto));
	}

	@GetMapping
	public ResponseEntity<Page<OrderItemDTO>> getAllOrderItems(@RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "5") int size) {

		return ResponseEntity.ok(service.getAllOrderItems(page, size));
	}

	@GetMapping("/{id}")
	public ResponseEntity<OrderItemDTO> getOneOrderItem(@PathVariable Long id) {

		return ResponseEntity.ok(service.getOneOrderItem(id));
	}

	@PutMapping("/{id}")
	public ResponseEntity<OrderItemDTO> updateOrderItem(@PathVariable Long id, @RequestBody OrderItemDTO dto) {

		return ResponseEntity.ok(service.updateOrderItem(id, dto));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<String> deleteOrderItem(@PathVariable Long id) {

		service.deleteOrderItem(id);

		return ResponseEntity.ok("Order Item Deleted Successfully");
	}
}