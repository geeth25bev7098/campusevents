package com.vitap.campusevents.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "portal_settings")
public class PortalSettings {

    @Id
    private Integer id = 1;

    @Column(name = "page_name", length = 120, nullable = false)
    private String pageName;

    @Column(name = "institution_name", length = 120, nullable = false)
    private String institutionName;

    @Column(name = "custom_domain", length = 160, nullable = false)
    private String customDomain;

    @Column(length = 240, nullable = false)
    private String tagline;

    @Column(length = 500)
    private String announcement;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getPageName() { return pageName; }
    public void setPageName(String pageName) { this.pageName = pageName; }

    public String getInstitutionName() { return institutionName; }
    public void setInstitutionName(String institutionName) { this.institutionName = institutionName; }

    public String getCustomDomain() { return customDomain; }
    public void setCustomDomain(String customDomain) { this.customDomain = customDomain; }

    public String getTagline() { return tagline; }
    public void setTagline(String tagline) { this.tagline = tagline; }

    public String getAnnouncement() { return announcement; }
    public void setAnnouncement(String announcement) { this.announcement = announcement; }
}
