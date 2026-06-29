package com.promtmanagement.api;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@MapperScan("com.promtmanagement.api.mapper")
@SpringBootApplication
public class PromtManagementApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(PromtManagementApiApplication.class, args);
    }
}
