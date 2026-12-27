package com.ecommerce.multivendor.entity;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Table(name = "vendors")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(exclude = { "user", "products" })
@SQLDelete(sql = "UPDATE vendors SET is_deleted = true WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Vendor {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@EqualsAndHashCode.Include
	private Long id;

	@Column(nullable = false)
	private String businessName;

	@Column(nullable = false, unique = true)
	private String businessEmail;

	private String phone;

	private String description;

	private String address;

	private String gstNumber;

	@Enumerated(EnumType.STRING)
	@Column(length = 20)
	private VendorStatus status = VendorStatus.ACTIVE;

	private LocalDateTime createdAt;

	private boolean isDeleted = false;

	@OneToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "user_id", unique = true)
	private User user;

	@OneToMany(mappedBy = "vendor", fetch = FetchType.LAZY)
	private List<Product> products = new ArrayList<>();

	@PrePersist
	public void onCreate() {
		if (this.createdAt == null) {
			this.createdAt = LocalDateTime.now();
		}
		if (this.status == null) {
			this.status = VendorStatus.ACTIVE;
		}
	}

	public void addProduct(Product product) {
		if (this.products == null) {
			this.products = new ArrayList<>();
		}
		if (!this.products.contains(product)) {
			this.products.add(product);
		}
		product.setVendor(this);
	}

	public void removeProduct(Product product) {
		if (this.products != null) {
			this.products.remove(product);
		}
		product.setVendor(null);
	}
}
