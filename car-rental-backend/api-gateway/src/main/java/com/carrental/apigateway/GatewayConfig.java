package com.carrental.apigateway;

import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Configuration
public class GatewayConfig {

    @Bean
    public GlobalFilter customGlobalFilter() {
        return (exchange, chain) -> {
            ServerWebExchange mutatedExchange = exchange.mutate()
                    .request(r -> {
                        String authHeader = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
                        if (authHeader != null && !authHeader.isEmpty()) {
                            r.header(HttpHeaders.AUTHORIZATION, authHeader);
                        }
                    })
                    .build();

            return chain.filter(mutatedExchange).then(Mono.fromRunnable(() -> {
                // Optional: Logging after request
                System.out.println("Request passed through API Gateway: " + exchange.getRequest().getURI());
            }));
        };
    }
}
