# Stage 1: Build the application using Maven and JDK 17
FROM eclipse-temurin:17-jdk-jammy AS builder

WORKDIR /app

# Copy Maven wrapper files and pom.xml
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./

# Ensure Maven wrapper has execution permissions in Linux
RUN chmod +x mvnw

# Copy source code
COPY src/ src/


# Build production executable JAR (skipping unit tests during image build)
RUN ./mvnw clean package -DskipTests -B

# Stage 2: Minimal, secure production runtime
FROM eclipse-temurin:17-jre-jammy

WORKDIR /app

# Create a non-privileged user and group for security
RUN addgroup --system appgroup && adduser --system --ingroup appgroup appuser

# Copy executable jar from builder stage
COPY --from=builder /app/target/*.jar app.jar

# Grant ownership to non-root user
RUN chown -R appuser:appgroup /app

USER appuser

# Default port (Render automatically sets $PORT)
ENV PORT=8080
EXPOSE ${PORT}

# Run the Spring Boot application
ENTRYPOINT ["java", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
