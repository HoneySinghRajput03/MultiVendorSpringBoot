package com.ecommerce.multivendor.dto;

import java.time.LocalDate;

import lombok.Data;

@Data
public class OrderDTO {

	private Long id;

	private LocalDate orderDate;

	private Double totalAmount;

}