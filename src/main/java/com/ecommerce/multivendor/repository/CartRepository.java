package com.ecommerce.multivendor.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ecommerce.multivendor.entity.Cart;

@Repository
public interface CartRepository extends JpaRepository<Cart, Long>{

}