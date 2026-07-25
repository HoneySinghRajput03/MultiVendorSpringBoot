package com.ecommerce.multivendor.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.ecommerce.multivendor.entity.User;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

}