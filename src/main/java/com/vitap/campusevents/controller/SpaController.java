package com.vitap.campusevents.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping("/checkin")
    public String forwardCheckin() {
        return "forward:/index.html";
    }
}
