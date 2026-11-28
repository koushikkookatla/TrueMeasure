FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml settings.xml ./
COPY src ./src
RUN mvn -s settings.xml clean package -DskipTests -B

FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
RUN apk add --no-cache fontconfig ttf-dejavu
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-Xmx300m", "-Xms128m", "-jar", "app.jar"]
