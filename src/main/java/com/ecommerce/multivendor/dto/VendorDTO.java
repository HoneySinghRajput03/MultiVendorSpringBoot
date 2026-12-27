package com.ecommerce.multivendor.dto;

import java.time.LocalDateTime;

import com.ecommerce.multivendor.entity.VendorStatus;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class VendorDTO {

	private Long id;

	@NotBlank(message = "Business name is required")
	private String businessName;

	@NotBlank(message = "Business email is required")
	@Email(message = "Business email must be valid")
	private String businessEmail;

	private String phone;

	private String description;

	private String address;

	private String gstNumber;

	private VendorStatus status;

	private LocalDateTime createdAt;

	private Long userId;

}
