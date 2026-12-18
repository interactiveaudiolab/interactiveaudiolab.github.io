---
templateEngineOverride: liquid
layout: default
title: People
permalink: /people/
navigation: people
---

{%- include title.html -%}

{% assign anchors= "current,alumni" | split: ","%}

<nav class="sub-nav">
    <ul class="nav">
    {% for category in anchors %}
    <li class="nav-item">
        <a class="nav-link" href="#{{category}}">{{category}}</a>
    </li>
    {% endfor %}
    </ul>
</nav>

{% include list.html collection=collections.people-current title="Current Members" anchor-tag="current" %}

{% include list.html collection=collections.people-alumni title="Alumni" anchor-tag="alumni" %}

