package com.bank.productmanager.hello;

import org.springframework.stereotype.Service;

@Service
public class HelloService {
    public String sayHello() {
        return "Hello, World!";
    }

}
