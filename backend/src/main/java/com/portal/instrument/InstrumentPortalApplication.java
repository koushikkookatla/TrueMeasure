package com.portal.instrument;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class InstrumentPortalApplication {

    public static void main(String[] args) {
        SpringApplication.run(InstrumentPortalApplication.class, args);
    }
}
