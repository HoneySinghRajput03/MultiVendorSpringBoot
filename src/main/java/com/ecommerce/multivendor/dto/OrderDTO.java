package com.ecommerce.multivendor.dto;

import java.time.LocalDate;
import java.util.List;

import com.ecommerce.multivendor.entity.OrderStatus;

import lombok.Data;

@Data
public class OrderDTO {

	private Long id;

	private LocalDate orderDate;

	private Double totalAmount;

	private OrderStatus status;

	private Long customerId;

	private String customerName;

	private List<OrderItemDTO> items;

}
