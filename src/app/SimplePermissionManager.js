// Namespace definition
Ext.ns("SynoCommunity.SimplePermissionManager");

// Application definition
Ext.define("SynoCommunity.SimplePermissionManager.AppInstance", {
    extend: "SYNO.SDS.AppInstance",
    appWindowName: "SynoCommunity.SimplePermissionManager.AppWindow",
    constructor: function () {
        this.callParent(arguments);
    },
});

// Translator
_V = function (category, element) {
    return _TT("SynoCommunity.SimplePermissionManager.AppInstance", category, element)
}

// Window definition
Ext.define("SynoCommunity.SimplePermissionManager.AppWindow", {
    extend: "SYNO.SDS.AppWindow",
    appInstance: null,
    tabs: null,
    onOpen: function (a) {
        SynoCommunity.SimplePermissionManager.AppWindow.superclass.onOpen.call(
            this,
            a
        );
    },
    constructor: function (config) {
        this.appInstance = config.appInstance;
        this.injectStyles();
        this.grids = [];

        this.tabs = function () {
            var allTabs = [];

            allTabs.push({
                title: _V("ui", "overview"),
                layout: "fit",
                items: [this.createOverview()],
            });

            allTabs.push({
                title: _V("ui", "packages"),
                layout: "fit",
                items: [this.createPackageGrid()],
            });

            allTabs.push({
                title: _V("ui", "users"),
                layout: "fit",
                items: [this.createUserGrid()],
            });

            allTabs.push({
                title: _V("ui", "audit_logs"),
                layout: "fit",
                items: [this.createAuditLogsGrid()],
            });

            return allTabs;
        }.call(this);

        config = Ext.apply(
            {
                resizable: true,
                maximizable: true,
                minimizable: true,
                width: 960,
                height: 660,
                minWidth: 760,
                minHeight: 540,
                padding: "16px",
                items: [
                    {
                        xtype: "syno_tabpanel",
                        activeTab: 0,
                        plain: true,
                        border: false,
                        bodyStyle: "background: transparent;",
                        items: this.tabs,
                        deferredRender: true,
                    },
                ],
            },
            config
        );

        this.callParent([config]);
        this.on("resize", this.resizeGrids, this);
        this.resizeGrids();
    },
    resizeGrids: function () {
        if (!this.grids) {
            return;
        }
        var height = Math.max(260, (this.getHeight() || 660) - 145);
        Ext.each(this.grids, function (grid) {
            if (grid && grid.setHeight) {
                grid.setHeight(height);
            }
        });
        var overview = Ext.getCmp("spm_overview");
        if (overview && overview.setHeight) {
            overview.setHeight(height);
        }
    },
    injectStyles: function () {
        if (
            document.getElementById("spm-ui-style") ||
            !Ext.util.CSS ||
            !Ext.util.CSS.createStyleSheet
        ) {
            return;
        }

        var css = [
            ".spm-overview{padding:0 2px 2px;color:#263445;}",
            ".spm-hero{box-sizing:border-box;padding:22px 24px;border:1px solid #d7e0ec;border-radius:6px;background-color:#f7f9fc;}",
            ".spm-hero .x-panel-body{background:transparent!important;color:inherit!important;padding:0!important;}",
            ".spm-hero-active{background-color:#f1faf5;border-color:#c4e4d2;}",
            ".spm-hero-inactive{background-color:#fff8ea;border-color:#efd8a8;}",
            ".spm-hero-disabled{background-color:#f4f5f7;border-color:#cfd6e1;}",
            ".spm-hero-unknown{background-color:#f5f7fa;border-color:#d7e0ec;}",
            ".spm-hero-top{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;}",
            ".spm-hero-copy{min-width:0;}",
            ".spm-eyebrow{margin-bottom:2px;color:#69798e;font-size:11px;font-weight:700;letter-spacing:1px;line-height:16px;text-transform:uppercase;}",
            ".spm-hero-title{display:flex;align-items:center;margin-top:5px;color:#223045;font-size:26px;font-weight:600;line-height:34px;}",
            ".spm-hero-dot{display:inline-block;width:11px;height:11px;margin-right:12px;border-radius:50%;background:#8896a8;}",
            ".spm-hero-active .spm-hero-dot{background:#2ba866;box-shadow:0 0 0 5px rgba(43,168,102,0.12);}",
            ".spm-hero-inactive .spm-hero-dot{background:#d99a20;box-shadow:0 0 0 5px rgba(217,154,32,0.12);}",
            ".spm-hero-disabled .spm-hero-dot{background:#7f8c9e;box-shadow:0 0 0 5px rgba(127,140,158,0.12);}",
            ".spm-hero-desc{margin-top:6px;color:#5d6d82;font-size:13px;line-height:20px;}",
            ".spm-service-chip{display:inline-block;padding:5px 10px;border:1px solid #d6deea;border-radius:3px;background:#fff;color:#5c6f87;font-family:Consolas,Monaco,monospace;font-size:12px;line-height:18px;white-space:nowrap;}",
            ".spm-card-row{display:flex;gap:14px;margin-top:14px;}",
            ".spm-card{box-sizing:border-box;flex:1;min-width:0;padding:16px 18px;border:1px solid #dfe6ef;border-radius:6px;background:#fff;}",
            ".spm-card-label{color:#68788c;font-size:12px;line-height:18px;}",
            ".spm-card-value{margin-top:6px;color:#223045;font-size:20px;font-weight:600;line-height:28px;}",
            ".spm-card-value-ok{color:#1e7a4b;}",
            ".spm-card-value-warn{color:#946200;}",
            ".spm-card-detail{margin-top:5px;color:#7a8797;font-size:12px;line-height:18px;}",
            ".spm-tip{display:flex;gap:12px;margin-top:14px;padding:13px 16px;border-left:3px solid #4d84d6;border-radius:3px;background:#f4f8fd;color:#56677c;font-size:12px;line-height:19px;}",
            ".spm-tip-title{color:#31527d;font-weight:600;white-space:nowrap;}",
            ".spm-tip-body{min-width:0;}",
            ".spm-action-panel{box-sizing:border-box;margin-top:14px;padding:14px 16px;border:1px dashed #d9c292;border-radius:6px;background:#fffdf8;}",
            ".spm-action-panel .x-panel-body{background:transparent!important;padding:0!important;}",
            ".spm-action-panel .x-btn{margin-left:18px;}",
            ".spm-action-title{margin-bottom:2px;color:#4d3e23;font-size:13px;font-weight:600;line-height:19px;}",
            ".spm-action-copy{color:#665a45;font-size:12px;line-height:19px;}",
            ".spm-switch-panel{box-sizing:border-box;margin-top:14px;padding:14px 16px;border:1px solid #dfe6ef;border-radius:6px;background:#fff;}",
            ".spm-switch-panel .x-panel-body{background:transparent!important;padding:0!important;}",
            ".spm-switch-panel .x-form-check-wrap{margin-left:18px;}",
            ".spm-switch-title{margin-bottom:2px;color:#2b3d55;font-size:13px;font-weight:600;line-height:19px;}",
            ".spm-switch-copy{color:#68788c;font-size:12px;line-height:18px;}",
            ".spm-grid .x-grid3-header{background:#f5f8fc;}",
            ".spm-grid .x-grid3-hd-inner{color:#405168;font-weight:600;}",
            ".spm-grid .x-grid3-cell-inner{color:#344256;}",
            ".spm-grid-hint,.spm-grid-hint .x-toolbar-text{color:#68788c;font-size:12px;}",
            ".spm-badge{display:inline-block;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:600;line-height:18px;}",
            ".spm-badge-ok{background:#e2f5ea;color:#1e7a4b;}",
            ".spm-badge-deny{background:#fde7e7;color:#a73d3d;}",
            ".spm-badge-neutral{background:#edf0f5;color:#5f6d80;}",
            ".spm-muted{color:#8c98a8;}",
            ".spm-cell-ellipsis{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}",
            "@media (max-width:840px){.spm-card-row{display:block}.spm-card{display:block;margin-bottom:10px}.spm-hero-top{display:block}.spm-service-chip{display:inline-block;margin-top:12px}}",
        ].join("");

        Ext.util.CSS.createStyleSheet(css, "spm-ui-style");
    },
    loadStatus: function () {
        var status = {
            active: false,
            major: 0,
            minor: 0,
            base: 0,
            loadError: true,
        };

        Ext.Ajax.request({
            url: "/webman/3rdparty/SimplePermissionManager/cgi/status.cgi",
            method: "GET",
            async: false,
            timeout: 60000,
            success: function (response) {
                try {
                    var data = Ext.decode(response.responseText);
                    if (
                        data &&
                        typeof data === "object" &&
                        typeof data.active === "boolean"
                    ) {
                        status = Ext.apply(status, data);
                        status.loadError = false;
                    }
                } catch (error) {
                    console.log("invalid status response", error);
                }
            },
            failure: function (response) {
                console.log("fetch status failed", response);
            },
        });

        return status;
    },
    loadConfig: function () {
        var config = {
            trustSignature: false,
            enabled: true,
            loadError: true,
        };

        Ext.Ajax.request({
            url: "/webman/3rdparty/SimplePermissionManager/cgi/config.cgi",
            method: "GET",
            async: false,
            timeout: 60000,
            success: function (response) {
                try {
                    var data = Ext.decode(response.responseText);
                    if (
                        data &&
                        typeof data === "object" &&
                        typeof data.trustSignature === "boolean"
                    ) {
                        config = Ext.apply(config, data);
                        if (typeof config.enabled !== "boolean") {
                            config.enabled = true;
                        }
                        config.loadError = false;
                    }
                } catch (error) {
                    console.log("invalid config response", error);
                }
            },
            failure: function (response) {
                console.log("fetch config failed", response);
            },
        });

        return config;
    },
    createSummaryCardHtml: function (label, value, detail, valueClass) {
        return (
            '<div class="spm-card">' +
            '<div class="spm-card-label">' +
            label +
            "</div>" +
            '<div class="spm-card-value ' +
            (valueClass || "") +
            '">' +
            value +
            "</div>" +
            '<div class="spm-card-detail">' +
            detail +
            "</div>" +
            "</div>"
        );
    },
    getEffectiveState: function (status, config) {
        if (!status || status.loadError) {
            return "unknown";
        }
        if (!status.active) {
            return "inactive";
        }
        if (!config || config.loadError) {
            return "unknown";
        }
        if (config.enabled === false) {
            return "disabled";
        }
        return "active";
    },
    getHeroHtml: function (status) {
        var title;
        var description;
        var state = this.getEffectiveState(status, this.configData);

        if (state === "unknown") {
            title = _V("ui", "status_unknown");
            description = _V("ui", "status_unknown_hint");
        } else if (state === "active") {
            title = _V("ui", "status_active");
            description = _V("ui", "status_active_hint");
        } else if (state === "disabled") {
            title = _V("ui", "status_disabled");
            description = _V("ui", "status_disabled_hint");
        } else {
            title = _V("ui", "status_inactive");
            description = _V("ui", "status_inactive_hint");
        }

        return (
            '<div class="spm-hero-top">' +
            '<div class="spm-hero-copy">' +
            '<div class="spm-eyebrow">' +
            _V("ui", "status") +
            "</div>" +
            '<div class="spm-hero-title"><span class="spm-hero-dot"></span>' +
            title +
            "</div>" +
            '<div class="spm-hero-desc">' +
            description +
            "</div>" +
            "</div>" +
            '<span class="spm-service-chip">spm-exec</span>' +
            "</div>"
        );
    },
    getSummaryCardsHtml: function (status) {
        var config = this.configData || {loadError: true};
        var dsmVersion = _V("ui", "unknown");
        var dsmDetail = _V("ui", "dsm_version_unknown");
        if (!status.loadError && status.major) {
            dsmVersion = "DSM " + status.major + "." + status.minor;
            dsmDetail = status.base
                ? _V("ui", "dsm_build") + " " + status.base
                : _V("ui", "dsm_version_detail");
        }

        var trustValue = _V("ui", "unknown");
        var trustDetail = _V("ui", "config_unknown_hint");
        var trustClass = "";
        if (!config.loadError) {
            if (config.trustSignature) {
                trustValue = _V("ui", "signature_trust_enabled");
                trustDetail = _V("ui", "signature_trust_enabled_hint");
                trustClass = "spm-card-value-ok";
            } else {
                trustValue = _V("ui", "signature_trust_disabled");
                trustDetail = _V("ui", "signature_trust_disabled_hint");
                trustClass = "spm-card-value-warn";
            }
        }

        return (
            '<div class="spm-card-row">' +
            this.createSummaryCardHtml(
                _V("ui", "dsm_version"),
                dsmVersion,
                dsmDetail,
                ""
            ) +
            this.createSummaryCardHtml(
                _V("ui", "trust_signature"),
                trustValue,
                trustDetail,
                trustClass
            ) +
            this.createSummaryCardHtml(
                _V("ui", "authorization_mode"),
                _V("ui", "authorization_uid"),
                _V("ui", "authorization_uid_hint"),
                ""
            ) +
            "</div>"
        );
    },
    createOverview: function () {
        var status = this.loadStatus();
        var config = this.loadConfig();
        this.statusData = status;
        this.configData = config;

        var effectiveState = this.getEffectiveState(status, config);
        var heroStateClass = "spm-hero-" + effectiveState;

        var activeButton = {
            id: "active_button",
            xtype: "syno_button",
            btnStyle: "blue",
            text: _V("ui", "activate"),
            width: 116,
            hidden: status.active || status.loadError,
            handler: this.onActive.bind(this),
        };

        if (status.major == 7) {
            if (status.minor == 0 || status.minor == 1) {
                activeButton.handler = this.onActiveDirectly.bind(this);
            }
        }

        var actionBar = {
            id: "spm_activation_bar",
            xtype: "panel",
            anchor: "100%",
            cls: "spm-action-panel",
            border: false,
            bodyStyle: "background: transparent; padding: 0;",
            layout: "hbox",
            layoutConfig: {
                align: "middle",
            },
            height: 92,
            hidden: status.active || status.loadError,
            items: [
                {
                    xtype: "panel",
                    flex: 1,
                    height: 64,
                    border: false,
                    bodyStyle: "background: transparent; padding: 0;",
                    html:
                        '<div class="spm-action-title">' +
                        _V("ui", "activate_title") +
                        "</div>" +
                        '<div class="spm-action-copy">' +
                        _V("ui", "activate_hint") +
                        "</div>",
                },
                activeButton,
            ],
        };

        var hero = new Ext.Panel({
            id: "spm_status_hero",
            border: false,
            anchor: "100%",
            height: 134,
            cls: "spm-hero " + heroStateClass,
            bodyStyle: "background: transparent; padding: 0;",
            html: this.getHeroHtml(status),
        });

        var cards = new Ext.Panel({
            id: "spm_summary_cards",
            border: false,
            anchor: "100%",
            height: 154,
            bodyStyle: "background: transparent; padding: 0;",
            html: this.getSummaryCardsHtml(status),
        });

        var switchPanel = {
            id: "spm_effective_switch_panel",
            xtype: "panel",
            anchor: "100%",
            cls: "spm-switch-panel",
            border: false,
            bodyStyle: "background: transparent; padding: 0;",
            layout: "hbox",
            layoutConfig: {
                align: "middle",
            },
            height: 88,
            items: [
                {
                    xtype: "panel",
                    flex: 1,
                    height: 60,
                    border: false,
                    bodyStyle: "background: transparent; padding: 0;",
                    html:
                        '<div class="spm-switch-title">' +
                        _V("ui", "effective_switch") +
                        "</div>" +
                        '<div class="spm-switch-copy">' +
                        _V("ui", "effective_switch_hint") +
                        "</div>",
                },
                {
                    id: "spm_enabled_switch",
                    xtype: "syno_checkbox",
                    boxLabel: _V("ui", "enable"),
                    checked: !config.loadError && config.enabled !== false,
                    disabled: config.loadError,
                    listeners: {
                        check: function (field, checked) {
                            this.onEffectiveSwitchChange(field, checked);
                        },
                        scope: this,
                    },
                },
            ],
        };

        var note = new Ext.Panel({
            border: false,
            anchor: "100%",
            height: 68,
            bodyStyle: "background: transparent; padding: 0;",
            html:
                '<div class="spm-tip">' +
                '<div class="spm-tip-title">' +
                _V("ui", "permission_note_title") +
                "</div>" +
                '<div class="spm-tip-body">' +
                _V("ui", "permission_note") +
                "</div>" +
                "</div>",
        });

        return new Ext.Panel({
            id: "spm_overview",
            cls: "spm-overview",
            border: false,
            height: 500,
            autoScroll: true,
            bodyStyle: "background: transparent; padding: 0;",
            layout: "anchor",
            items: [hero, cards, switchPanel, actionBar, note],
        });
    },
    updateOverview: function (status) {
        this.statusData = status;

        var hero = Ext.getCmp("spm_status_hero");
        if (hero) {
            hero.removeClass("spm-hero-active");
            hero.removeClass("spm-hero-inactive");
            hero.removeClass("spm-hero-disabled");
            hero.removeClass("spm-hero-unknown");
            var state = this.getEffectiveState(status, this.configData);
            hero.addClass("spm-hero-" + state);
            if (hero.body && hero.body.update) {
                hero.body.update(this.getHeroHtml(status));
            }
        }

        var cards = Ext.getCmp("spm_summary_cards");
        if (cards && cards.body && cards.body.update) {
            cards.body.update(this.getSummaryCardsHtml(status));
        }

        var visible = !status.active && !status.loadError;
        var actionBar = Ext.getCmp("spm_activation_bar");
        if (actionBar) {
            if (visible) {
                actionBar.show();
            } else {
                actionBar.hide();
            }
            if (actionBar.doLayout) {
                actionBar.doLayout();
            }
        }
        var activeButton = Ext.getCmp("active_button");
        if (activeButton) {
            if (visible) {
                activeButton.show();
            } else {
                activeButton.hide();
            }
        }
        var overview = Ext.getCmp("spm_overview");
        if (overview && overview.doLayout) {
            overview.doLayout();
        }
    },
    setOverviewActive: function (active) {
        var status = Ext.apply({}, this.statusData || {});
        status.active = active;
        status.loadError = false;
        this.updateOverview(status);
    },
    onEffectiveSwitchChange: function (field, checked) {
        if (this.switchUpdating) {
            return;
        }
        this.switchUpdating = true;
        if (field && field.disable) {
            field.disable();
        }
        Ext.Ajax.request({
            url: "/webman/3rdparty/SimplePermissionManager/cgi/update-config.cgi",
            method: "POST",
            timeout: 60000,
            jsonData: {
                enabled: checked,
            },
            success: function (response) {
                var result = null;
                try {
                    result = Ext.decode(response.responseText);
                } catch (error) {
                    console.log("invalid update-config response", error);
                }
                this.finishEffectiveSwitchUpdate(field, checked, result);
            },
            failure: function (response) {
                console.log("update-config request failed", response);
                this.finishEffectiveSwitchUpdate(field, checked, null);
            },
            scope: this,
        });
    },
    finishEffectiveSwitchUpdate: function (field, checked, result) {
        var success =
            result &&
            result.success === true &&
            typeof result.enabled === "boolean";

        if (success) {
            this.configData.enabled = result.enabled;
            this.configData.loadError = false;
            if (
                field &&
                field.getValue &&
                field.getValue() !== result.enabled &&
                field.setValue
            ) {
                field.setValue(result.enabled);
            }
            this.updateOverview(this.statusData);
        } else {
            if (field && field.setValue) {
                field.setValue(!checked);
            }
            Ext.Msg.alert(
                _V("ui", "effective_switch"),
                _V("ui", "update_config_failed")
            );
        }

        this.switchUpdating = false;
        if (field && field.enable) {
            field.enable();
        }
    },
    fetchSynoConfirmPWToken: function (callback) {
        this.sendWebAPI({
            api: "SYNO.Core.User.PasswordConfirm",
            method: "auth",
            version: 2,
            params: {
                password: Ext.getCmp("confirm_password").getValue(),
            },
            callback: function (success, response) {
                if (!success) {
                    window.alert(_V("ui", "invalid_password"));
                    return;
                }

                if (
                    response.SynoConfirmPWToken === null ||
                    (typeof response.SynoConfirmPWToken === "string" &&
                        response.SynoConfirmPWToken.trim() === "")
                ) {
                    console.log("empty SynoConfirmPWToken");
                    return;
                }

                callback(response.SynoConfirmPWToken);
            },
            scope: this,
        });
    },
    sendCreateSchedulerTaskWebAPI: function (token) {
        var params = {
            task_name: "Active Simple Permission Manager",
            owner: { 0: "root" },
            event: "bootup",
            enable: true,
            depend_on_task: "",
            notify_enable: false,
            notify_mail: "",
            notify_if_error: false,
            operation_type: "script",
            operation: "spm-update",
        };

        if (token != "") {
            params.SynoConfirmPWToken = token;
        }

        var args = {
            // api: "SYNO.Core.EventScheduler.Root",
            method: "create",
            version: 1,
            params: params,
            callback: function (success, message) {
                if (!success) {
                    console.log("error create EventScheduler task");
                    return;
                }

                if (token != "") {
                    this.runSchedulerTask();
                } else {
                    this.sendRunSchedulerTaskWebAPI("");
                }
            },
            scope: this,
        };

        if (token != "") {
            args.api = "SYNO.Core.EventScheduler.Root";
        } else {
            args.api = "SYNO.Core.EventScheduler";
        }

        this.sendWebAPI(args);
    },
    createAndRunSchedulerTask: function () {
        this.fetchSynoConfirmPWToken(
            this.sendCreateSchedulerTaskWebAPI.bind(this)
        );
    },
    sendRunSchedulerTaskWebAPI: function (token) {
        var args = {
            api: "SYNO.Core.EventScheduler",
            method: "run",
            version: 1,
            params: {
                task_name: "Active Simple Permission Manager",
            },
            callback: function (success, message, data) {
                if (!success) {
                    console.log("error run EventScheduler task");
                    return;
                }

                if (token != "") {
                    this.deleteSchedulerTask();
                } else {
                    this.sendDeleteSchedulerTaskWebAPI("");
                }
            },
            scope: this,
        };

        if (token != "") {
            args.params.SynoConfirmPWToken = token;
        }
        this.sendWebAPI(args);
    },
    runSchedulerTask: function () {
        this.fetchSynoConfirmPWToken(
            this.sendRunSchedulerTaskWebAPI.bind(this)
        );
    },
    sendDeleteSchedulerTaskWebAPI: function (token) {
        var args = {
            api: "SYNO.Core.EventScheduler",
            method: "delete",
            version: 1,
            params: {
                task_name: "Active Simple Permission Manager",
            },
            callback: function (success, message, data) {
                if (!success) {
                    console.log("error delete EventScheduler task");
                    return;
                }

                if (token != "") {
                    var dialog = Ext.getCmp("confirm_password_dialog");
                    if (dialog) {
                        dialog.close();
                    }
                }
                this.setOverviewActive(true);
            },
            scope: this,
        };

        if (token != "") {
            args.params.SynoConfirmPWToken = token;
        }

        this.sendWebAPI(args);
    },
    deleteSchedulerTask: function () {
        this.fetchSynoConfirmPWToken(
            this.sendDeleteSchedulerTaskWebAPI.bind(this)
        );
    },
    // Call Active on click
    onActive: function () {
        var window = new SYNO.SDS.ModalWindow({
            id: "confirm_password_dialog",
            title: _T("common", "enter_password_to_continue"),
            width: 500,
            height: 200,
            resizable: !1,
            layout: "fit",
            buttons: [
                {
                    xtype: "syno_button",
                    text: _T("common", "alt_cancel"),
                    scope: this,
                    handler: function () {
                        Ext.getCmp("confirm_password_dialog").close();
                    },
                },
                {
                    xtype: "syno_button",
                    text: _T("common", "submit"),
                    btnStyle: "blue",
                    scope: this,
                    handler: this.createAndRunSchedulerTask.bind(this),
                },
            ],
            items: [
                {
                    xtype: "syno_formpanel",
                    id: "password_form_panel",
                    bodyStyle: "padding: 0",
                    items: [
                        {
                            xtype: "syno_displayfield",
                            value: String.format(
                                _T("common", "enter_user_password")
                            ),
                        },
                        {
                            xtype: "syno_textfield",
                            fieldLabel: _T("common", "password"),
                            textType: "password",
                            id: "confirm_password",
                        },
                    ],
                },
            ],
        });
        window.open();
    },
    // Call Active on click
    onActiveDirectly: function () {
        this.sendCreateSchedulerTaskWebAPI("");
    },
    createHintBar: function (text) {
        return new SYNO.ux.Toolbar({
            items: [
                {
                    xtype: "tbtext",
                    text: text,
                    cls: "spm-grid-hint",
                },
            ],
        });
    },
    createAuditToolbar: function () {
        return new SYNO.ux.Toolbar({
            items: [
                {
                    xtype: "tbtext",
                    text: _V("ui", "audit_hint"),
                    cls: "spm-grid-hint",
                },
                {
                    xtype: "tbfill",
                },
                {
                    id: "clear_audit_logs_button",
                    xtype: "syno_button",
                    text: _V("ui", "clear_logs"),
                    handler: this.onClearAuditLogs.bind(this),
                },
            ],
        });
    },
    onClearAuditLogs: function () {
        Ext.Msg.confirm(
            _V("ui", "clear_logs_title"),
            _V("ui", "clear_logs_confirm"),
            function (button) {
                if (button !== "yes") {
                    return;
                }
                Ext.Ajax.request({
                    url: "/webman/3rdparty/SimplePermissionManager/cgi/clear-audit-logs.cgi",
                    method: "POST",
                    timeout: 60000,
                    success: function (response) {
                        var result = null;
                        try {
                            result = Ext.decode(response.responseText);
                        } catch (error) {
                            console.log("invalid clear-audit-logs response", error);
                        }
                        if (result && result.success === true) {
                            var grid = Ext.getCmp("spm_audit_grid");
                            if (grid && grid.getStore) {
                                grid.getStore().load({
                                    params: {
                                        offset: 0,
                                        limit: 10,
                                    },
                                });
                            }
                            Ext.Msg.alert(
                                _V("ui", "clear_logs_title"),
                                String.format(
                                    _V("ui", "clear_logs_success"),
                                    result.cleared || 0
                                )
                            );
                        } else {
                            Ext.Msg.alert(
                                _V("ui", "clear_logs_title"),
                                _V("ui", "clear_logs_failed")
                            );
                        }
                    },
                    failure: function (response) {
                        console.log("clear-audit-logs request failed", response);
                        Ext.Msg.alert(
                            _V("ui", "clear_logs_title"),
                            _V("ui", "clear_logs_failed")
                        );
                    },
                    scope: this,
                });
            },
            this
        );
    },
    createTrackedGrid: function (config) {
        var grid = new SYNO.ux.GridPanel(config);
        this.grids.push(grid);
        return grid;
    },
    // Create JSON Store grid calling list packages API
    createPackageGrid: function () {
        var localUrl =
            "/webman/3rdparty/SimplePermissionManager/cgi/list-packages.cgi";

        var gridStore = new SYNO.API.JsonStore({
            autoDestroy: true,
            url: localUrl,
            restful: true,
            root: "result",
            idProperty: "package",
            fields: [
                {
                    name: "enabled",
                    type: "boolean",
                },
                // {
                //     name: "id",
                //     type: "int",
                // },
                {
                    name: "package",
                    type: "string",
                },
                {
                    name: "version",
                    type: "string",
                },
                {
                    name: "description",
                    type: "string",
                },
            ],
        });

        var paging = new SYNO.ux.PagingToolbar({
            store: gridStore,
            displayInfo: true,
            pageSize: 10,
            refreshText: _V("ui", "refresh"),
        });

        var renderText = function (value) {
            if (value === null || value === undefined || value === "") {
                return '<span class="spm-muted">-</span>';
            }
            return Ext.util.Format.htmlEncode(String(value));
        };
        var renderDescription = function (value) {
            if (!value) {
                return '<span class="spm-muted">-</span>';
            }
            var text = Ext.util.Format.htmlEncode(String(value));
            return (
                '<span class="spm-cell-ellipsis" title="' +
                text +
                '">' +
                text +
                "</span>"
            );
        };

        var enableColumn = new SYNO.ux.EnableColumn({
            header: _V("ui", "enabled"),
            dataIndex: "enabled",
            width: 56,
            align: "center",
            bindRowClick: true,
            commitChanges: true,
            disableSelectAll: true,
            enableFastSelectAll: false,
            toggleRec: function(t) {
                var v = t.get(this.dataIndex);
                t.set(this.dataIndex, !v);
                t.json.enabled = !v;

                Ext.Ajax.request({
                    url: "/webman/3rdparty/SimplePermissionManager/cgi/update-package.cgi",
                    method: "POST",
                    timeout: 60000,
                    jsonData: {
                        package: t.json.package,
                        enabled: !v,
                    },
                    success: function (response) {
                        var result = response.responseText;
                        console.log("update-package.cgi response :\n" + result);
                    },
                    failure: function (response) {
                        window.alert(_V("ui", "request_failed"));
                    },
                });
            },
        });

        var c = {
            store: gridStore,
            plugins: [enableColumn],
            colModel: new Ext.grid.ColumnModel({
                defaults: {
                    sortable: true,
                    menuDisabled: true,
                    width: 100,
                    height: 20,
                },
                columns: [
                    enableColumn,
                    {
                        header: _V("ui", "package_name"),
                        width: 180,
                        dataIndex: "package",
                        renderer: renderText,
                    },
                    {
                        header: _V("ui", "version"),
                        width: 90,
                        dataIndex: "version",
                        renderer: renderText,
                    },
                    {
                        header: _V("ui", "description"),
                        width: 360,
                        dataIndex: "description",
                        renderer: renderDescription,
                    },
                ],
            }),
            selModel: new Ext.grid.RowSelectionModel(),
            viewConfig: {
                forceFit: true,
                emptyText: _V("ui", "no_packages"),
                onLoad: Ext.emptyFn,
                listeners: {
                    beforerefresh: function (f) {
                        f.scrollTop = f.scroller.dom.scrollTop;
                    },
                    refresh: function (f) {
                        f.scroller.dom.scrollTop = f.scrollTop;
                    },
                },
            },
            columnLines: true,
            frame: false,
            bbar: paging,
            height: 500,
            tbar: this.createHintBar(_V("ui", "packages_hint")),
            cls: "spm-grid resource-monitor-performance",
            listeners: {
                scope: this,
                render: function (grid) {
                    grid.getStore().load({
                        params: {
                            offset: 0,
                            limit: 10,
                        },
                    });
                },
            },
        };

        return this.createTrackedGrid(c);
    },
    // Create JSON Store grid calling list user API
    createUserGrid: function () {
        var localUrl =
            "/webman/3rdparty/SimplePermissionManager/cgi/list-users.cgi";

        var gridStore = new SYNO.API.JsonStore({
            autoDestroy: true,
            url: localUrl,
            restful: true,
            root: "result",
            idProperty: "name",
            fields: [
                {
                    name: "enabled",
                    type: "boolean",
                },
                {
                    name: "name",
                    type: "string",
                },
                {
                    name: "uid",
                    type: "int",
                },
                {
                    name: "gid",
                    type: "int",
                },
            ],
        });

        var paging = new SYNO.ux.PagingToolbar({
            store: gridStore,
            displayInfo: true,
            pageSize: 10,
            refreshText: _V("ui", "refresh"),
        });

        var renderText = function (value) {
            if (value === null || value === undefined || value === "") {
                return '<span class="spm-muted">-</span>';
            }
            return Ext.util.Format.htmlEncode(String(value));
        };

        var enableColumn = new SYNO.ux.EnableColumn({
            header: _V("ui", "enabled"),
            dataIndex: "enabled",
            width: 56,
            align: "center",
            bindRowClick: true,
            commitChanges: true,
            disableSelectAll: true,
            enableFastSelectAll: false,
            toggleRec: function(t) {
                var v = t.get(this.dataIndex);
                t.set(this.dataIndex, !v);
                t.json.enabled = !v;

                Ext.Ajax.request({
                    url: "/webman/3rdparty/SimplePermissionManager/cgi/update-user.cgi",
                    method: "POST",
                    timeout: 60000,
                    jsonData: {
                        name: t.json.name,
                        enabled: !v,
                    },
                    success: function (response) {
                        var result = response.responseText;
                        console.log("update-user.cgi response :\n" + result);
                    },
                    failure: function (response) {
                        window.alert(_V("ui", "request_failed"));
                    },
                });
            },
        });

        var c = {
            store: gridStore,
            plugins: [enableColumn],
            colModel: new Ext.grid.ColumnModel({
                defaults: {
                    sortable: true,
                    menuDisabled: true,
                    width: 100,
                    height: 20,
                },
                columns: [
                    enableColumn,
                    {
                        header: _V("ui", "user_id"),
                        width: 90,
                        dataIndex: "uid",
                    },
                    {
                        header: _V("ui", "user_name"),
                        width: 220,
                        dataIndex: "name",
                        renderer: renderText,
                    },
                    {
                        header: _V("ui", "group_id"),
                        width: 110,
                        dataIndex: "gid",
                    },
                ],
            }),
            selModel: new Ext.grid.RowSelectionModel(),
            viewConfig: {
                forceFit: true,
                emptyText: _V("ui", "no_users"),
                onLoad: Ext.emptyFn,
                listeners: {
                    beforerefresh: function (f) {
                        f.scrollTop = f.scroller.dom.scrollTop;
                    },
                    refresh: function (f) {
                        f.scroller.dom.scrollTop = f.scrollTop;
                    },
                },
            },
            columnLines: true,
            frame: false,
            bbar: paging,
            height: 500,
            tbar: this.createHintBar(_V("ui", "users_hint")),
            cls: "spm-grid resource-monitor-performance",
            listeners: {
                scope: this,
                render: function (grid) {
                    grid.getStore().load({
                        params: {
                            offset: 0,
                            limit: 10,
                        },
                    });
                },
            },
        };

        return this.createTrackedGrid(c);
    },
    // Create JSON Store grid calling list audit logs API
    createAuditLogsGrid: function () {
        var localUrl =
            "/webman/3rdparty/SimplePermissionManager/cgi/list-audit-logs.cgi";

        var gridStore = new SYNO.API.JsonStore({
            autoDestroy: true,
            url: localUrl,
            restful: true,
            root: "result",
            idProperty: "id",
            fields: [
                {
                    name: "id",
                    type: "int",
                },
                {
                    name: "created_at",
                    type: "string",
                },
                {
                    name: "command",
                    type: "string",
                },
                {
                    name: "uid",
                    type: "int",
                },
                {
                    name: "package",
                    type: "string",
                },
                {
                    name: "signature_signer",
                    type: "string",
                },
                {
                    name: "type",
                    type: "int",
                },
                {
                    name: "action",
                    type: "int",
                },
                {
                    name: "reason",
                    type: "string",
                },
            ],
        });

        var paging = new SYNO.ux.PagingToolbar({
            store: gridStore,
            displayInfo: true,
            pageSize: 10,
            refreshText: _V("ui", "refresh"),
        });

        var htmlEncode = function (value) {
            if (value === null || value === undefined) {
                value = "";
            }
            return Ext.util.Format.htmlEncode(String(value));
        };
        var renderTime = function (value) {
            if (!value) {
                return '<span class="spm-muted">-</span>';
            }
            var text = String(value)
                .replace("T", " ")
                .replace(/\.\d+/, "")
                .replace(/Z$/, "");
            return htmlEncode(text);
        };
        var renderResult = function (value) {
            if (Number(value) === 0) {
                return (
                    '<span class="spm-badge spm-badge-ok">' +
                    _V("ui", "approved") +
                    "</span>"
                );
            }
            if (Number(value) === 1) {
                return (
                    '<span class="spm-badge spm-badge-deny">' +
                    _V("ui", "denied") +
                    "</span>"
                );
            }
            return (
                '<span class="spm-badge spm-badge-neutral">' +
                _V("ui", "unknown") +
                "</span>"
            );
        };
        var renderIdentity = function (value, meta, record) {
            var type = Number(record.get("type"));
            if (type === 2) {
                return (
                    htmlEncode(_V("ui", "identity_signature")) +
                    " · " +
                    htmlEncode(record.get("signature_signer") || "-")
                );
            }
            if (type === 1) {
                return (
                    htmlEncode(_V("ui", "identity_package")) +
                    " · " +
                    htmlEncode(record.get("package") || "-")
                );
            }
            if (type === 0) {
                return htmlEncode(_V("ui", "identity_user")) + " · UID " + htmlEncode(record.get("uid"));
            }
            return (
                '<span class="spm-muted">' +
                htmlEncode(_V("ui", "unknown")) +
                "</span>"
            );
        };
        var renderEllipsis = function (value) {
            if (value === null || value === undefined || value === "") {
                return '<span class="spm-muted">-</span>';
            }
            var text = htmlEncode(value);
            return (
                '<span class="spm-cell-ellipsis" title="' +
                text +
                '">' +
                text +
                "</span>"
            );
        };

        var c = {
            id: "spm_audit_grid",
            store: gridStore,
            colModel: new Ext.grid.ColumnModel({
                defaults: {
                    sortable: true,
                    menuDisabled: true,
                    width: 100,
                    height: 20,
                },
                columns: [
                    {
                        header: _V("ui", "time"),
                        width: 150,
                        dataIndex: "created_at",
                        renderer: renderTime,
                    },
                    {
                        header: _V("ui", "result"),
                        width: 80,
                        dataIndex: "action",
                        align: "center",
                        renderer: renderResult,
                    },
                    {
                        header: _V("ui", "identity"),
                        width: 175,
                        dataIndex: "package",
                        renderer: renderIdentity,
                        sortable: false,
                    },
                    {
                        header: _V("ui", "command"),
                        width: 230,
                        dataIndex: "command",
                        renderer: renderEllipsis,
                    },
                    {
                        header: _V("ui", "reason"),
                        width: 270,
                        dataIndex: "reason",
                        renderer: renderEllipsis,
                    },
                ],
            }),
            selModel: new Ext.grid.RowSelectionModel(),
            viewConfig: {
                forceFit: true,
                emptyText: _V("ui", "no_audit_logs"),
                onLoad: Ext.emptyFn,
                listeners: {
                    beforerefresh: function (f) {
                        f.scrollTop = f.scroller.dom.scrollTop;
                    },
                    refresh: function (f) {
                        f.scroller.dom.scrollTop = f.scrollTop;
                    },
                },
            },
            columnLines: true,
            frame: false,
            bbar: paging,
            height: 500,
            tbar: this.createAuditToolbar(),
            cls: "spm-grid resource-monitor-performance",
            listeners: {
                scope: this,
                render: function (grid) {
                    grid.getStore().load({
                        params: {
                            offset: 0,
                            limit: 10,
                        },
                    });
                },
            },
        };

        return this.createTrackedGrid(c);
    },
});
