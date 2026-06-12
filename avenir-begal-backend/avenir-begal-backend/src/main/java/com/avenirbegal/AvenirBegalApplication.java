package com.avenirbegal;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class AvenirBegalApplication {
    public static void main(String[] args) {
        SpringApplication.run(AvenirBegalApplication.class, args);
    }
}
