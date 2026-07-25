package com.ecommerce.multivendor.entity;

import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import lombok.Data;

@Entity
@Data
@SQLDelete(sql = "UPDATE customer_profile SET is_deleted = true WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class CustomerProfile {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	private String address;

	private String city;

	private String state;

	private String pincode;

	private boolean isDeleted = false;


	@OneToOne
	@JoinColumn(name = "user_id")
	private User user;

}