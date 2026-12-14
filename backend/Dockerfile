# Stage 1: Build and extract layered JAR with Maven
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn dependency:go-offline -B

COPY src ./src
RUN mvn clean package -DskipTests -B && \
    java -Djarmode=tools -jar target/*.jar extract --application-filename app.jar --destination /app/extracted

# Stage 2: Minimal JRE Runtime (unpacked JAR + fast cold-start JVM flags)
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN addgroup -S lifestack && adduser -S lifestack -G lifestack
USER lifestack

COPY --from=build /app/extracted/lib ./lib
COPY --from=build /app/extracted/app.jar ./app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-XX:TieredStopAtLevel=1", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
