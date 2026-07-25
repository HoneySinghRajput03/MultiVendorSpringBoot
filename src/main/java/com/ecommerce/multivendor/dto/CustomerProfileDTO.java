package com.ecommerce.multivendor.dto;

import lombok.Data;

@Data
public class CustomerProfileDTO {

	private Long id;

	private String address;

	private String city;

	private String state;

	private String pincode;

	private Long userId;

}