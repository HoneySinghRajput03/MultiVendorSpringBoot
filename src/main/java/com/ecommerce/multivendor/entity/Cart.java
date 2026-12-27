package com.ecommerce.multivendor.entity;

import java.util.ArrayList;
import java.util.List;

import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

@Entity
@Getter
@Setter
@NoArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@ToString(exclude = "products")
@SQLDelete(sql = "UPDATE cart SET is_deleted = true WHERE id = ?")
@SQLRestriction("is_deleted = false")
public class Cart {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@EqualsAndHashCode.Include
	private Long id;

	private Integer quantity;

	private boolean isDeleted = false;

	// Never use CascadeType.ALL here: deleting a Cart must NOT delete catalog Products
	@ManyToMany(fetch = FetchType.LAZY)
	@JoinTable(name = "cart_products", joinColumns = @JoinColumn(name = "cart_id"), inverseJoinColumns = @JoinColumn(name = "product_id"))
	private List<Product> products = new ArrayList<>();

	public void addProduct(Product product) {
		if (this.products == null) {
			this.products = new ArrayList<>();
		}
		if (!this.products.contains(product)) {
			this.products.add(product);
		}
		if (product.getCarts() != null && !product.getCarts().contains(this)) {
			product.getCarts().add(this);
		}
	}

	public void removeProduct(Product product) {
		if (this.products != null) {
			this.products.remove(product);
		}
		if (product.getCarts() != null) {
			product.getCarts().remove(this);
		}
	}

}
