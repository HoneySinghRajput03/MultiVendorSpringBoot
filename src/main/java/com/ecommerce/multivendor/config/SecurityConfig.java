package com.ecommerce.multivendor.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

	@Autowired
	private JwtAuthFilter jwtAuthFilter;

	@Bean
	public PasswordEncoder passwordEncoder() {
		return new BCryptPasswordEncoder();
	}

	@Bean
	public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
		http
			.csrf(csrf -> csrf.disable())
			.cors(Customizer.withDefaults())
			.sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
			.exceptionHandling(ex -> ex
				.authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
			)
			.authorizeHttpRequests(auth -> auth
				// Preflight & public health/docs/error
				.requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
				.requestMatchers("/error", "/health", "/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**").permitAll()

				// Auth endpoints
				.requestMatchers(HttpMethod.POST, "/auth/register", "/auth/login").permitAll()
				.requestMatchers("/auth/me").authenticated()

				// Public storefront browsing (read-only)
				.requestMatchers(HttpMethod.GET, "/products", "/products/**", "/categories", "/categories/**").permitAll()
				.requestMatchers(HttpMethod.GET, "/vendors", "/vendors/search", "/vendors/*", "/vendors/*/products").permitAll()

				// Admin-only routes
				.requestMatchers("/admin/**").hasRole("ADMIN")
				.requestMatchers(HttpMethod.POST, "/products/bulk").hasAnyRole("ADMIN", "VENDOR")
				.requestMatchers(HttpMethod.PUT, "/products/bulk").hasAnyRole("ADMIN", "VENDOR")
				.requestMatchers(HttpMethod.PUT, "/products/*/restore").hasRole("ADMIN")

				// Vendor management routes
				.requestMatchers(HttpMethod.POST, "/vendors/register").authenticated()
				.requestMatchers(HttpMethod.POST, "/vendors/*/products").hasAnyRole("VENDOR", "ADMIN")
				.requestMatchers(HttpMethod.PATCH, "/vendors/*/products/*/inventory").hasAnyRole("VENDOR", "ADMIN")
				.requestMatchers(HttpMethod.GET, "/vendors/*/orders", "/vendors/*/analytics").hasAnyRole("VENDOR", "ADMIN")
				.requestMatchers(HttpMethod.PUT, "/vendors/*").hasAnyRole("VENDOR", "ADMIN")
				.requestMatchers(HttpMethod.DELETE, "/vendors/*").hasRole("ADMIN")

				// Catalog mutations
				.requestMatchers(HttpMethod.POST, "/products", "/categories").hasAnyRole("VENDOR", "ADMIN")
				.requestMatchers(HttpMethod.PUT, "/products/*", "/categories/*").hasAnyRole("VENDOR", "ADMIN")
				.requestMatchers(HttpMethod.DELETE, "/products/*", "/categories/*").hasAnyRole("VENDOR", "ADMIN")

				// Customer / authenticated routes
				.requestMatchers("/wishlist/**", "/carts/**", "/orders/**", "/orderItems/**", "/customerProfile/**", "/users/**").authenticated()

				.anyRequest().authenticated()
			)
			.addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

		return http.build();
	}
}
