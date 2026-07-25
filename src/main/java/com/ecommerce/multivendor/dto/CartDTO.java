package com.ecommerce.multivendor.dto;

import java.util.List;

import lombok.Data;

@Data
public class CartDTO {

	private Long id;

	private Integer quantity;

	private List<Long> productIds;

}