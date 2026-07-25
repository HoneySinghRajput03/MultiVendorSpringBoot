package com.ecommerce.multivendor;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class MultivendorApplication {

	public static void main(String[] args) {
		SpringApplication.run(MultivendorApplication.class, args);
	}

}
