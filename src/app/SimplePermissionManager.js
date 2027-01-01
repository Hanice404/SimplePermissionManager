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
                height: 620,
                minWidth: 760,
                minHeight: 540,
                padding: "16px",
                items: [
                    {
                        id: "spm_tabs",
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
        var height = Math.max(260, (this.getHeight() || 620) - 145);
        var tabPanel = Ext.getCmp("spm_tabs");
        if (tabPanel && tabPanel.getActiveTab) {
            var activeTab = tabPanel.getActiveTab();
            if (activeTab && activeTab.setHeight) {
                activeTab.setHeight(height);
                if (activeTab.doLayout) {
                    activeTab.doLayout();
                }
            }
        }
        Ext.each(this.grids, function (grid) {
            if (grid && grid.setHeight) {
                grid.setHeight(height);
            }
        });
        var overviewPanel = Ext.getCmp("spm_overview_panel");
        if (overviewPanel && overviewPanel.setHeight) {
            overviewPanel.setHeight(height);
            this.resizeOverviewPanel(height);
        }
    },
    injectStyles: function () {
        var existing = document.getElementById("spm-ui-style");
        if (existing && existing.parentNode) {
            existing.parentNode.removeChild(existing);
        }

        var css = [
            ".spm-overview-panel .x-panel-body{background:transparent!important;padding:0!important;}",
            ".spm-card-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-template-rows:repeat(2,minmax(0,1fr));gap:14px;height:100%;min-height:0;padding:2px 0 4px;box-sizing:border-box;}",
            ".spm-card{box-sizing:border-box;min-height:0;min-width:0;overflow:hidden;padding:16px 18px;border:1px solid transparent;border-radius:6px;}",
            ".spm-card-scrollable{overflow-y:auto;}",
            ".spm-card-title{display:flex;align-items:center;margin-bottom:12px;color:#243244;font-size:15px;font-weight:600;line-height:22px;}",
            ".spm-card-title:before{content:'';display:inline-block;width:4px;height:16px;margin-right:9px;border-radius:2px;background:#4a87d8;}",
            ".spm-card-status{background-color:#eef8f2;border-color:#cee6d8;}",
            ".spm-card-status .spm-card-title:before{background:#2ea866;}",
            ".spm-card-auth{background-color:#f4f1ff;border-color:#dcd5f4;}",
            ".spm-card-auth .spm-card-title:before{background:#7662d8;}",
            ".spm-card-control{background-color:#fff7e8;border-color:#f0dfba;}",
            ".spm-card-control .spm-card-title:before{background:#d99a20;}",
            ".spm-card-info{background-color:#f1f6fb;border-color:#d9e4ef;}",
            ".spm-card-info .spm-card-title:before{background:#5e88b8;}",
            ".spm-kv{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:5px 0;font-size:13px;line-height:20px;}",
            ".spm-k{color:#66768c;white-space:nowrap;}",
            ".spm-v{color:#223045;font-weight:600;text-align:right;word-break:break-word;}",
            ".spm-status-ok{color:#1e7a4b;}",
            ".spm-status-warn{color:#b26a00;}",
            ".spm-status-off{color:#65758b;}",
            ".spm-hint,.spm-copy{color:#566579;font-size:12px;line-height:20px;}",
            ".spm-activation-box{margin-top:10px;padding-top:10px;border-top:1px solid rgba(110,136,164,0.24);}",
            ".spm-action-button{display:block;box-sizing:border-box;width:100%;height:38px;margin-top:12px;padding:0 14px;border:0;border-radius:4px;background:#2f80ed;color:#fff;font-family:inherit;font-size:13px;font-weight:600;line-height:38px;text-align:center;cursor:pointer;}",
            ".spm-action-button:hover{background:#266fd4;}",
            ".spm-action-button:active{background:#205fb8;}",
            ".spm-action-button:disabled{background:#c7d0dc;color:#fff;cursor:default;}",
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
        ].join("");

        var style = document.createElement("style");
        style.id = "spm-ui-style";
        style.type = "text/css";
        style.appendChild(document.createTextNode(css));
        document.getElementsByTagName("head")[0].appendChild(style);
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
    getStatusPresentation: function (status, config) {
        var state = this.getEffectiveState(status, config);
        if (state === "active") {
            return {
                text: _V("ui", "status_active"),
                className: "spm-status-ok",
            };
        }
        if (state === "disabled") {
            return {
                text: _V("ui", "status_disabled"),
                className: "spm-status-off",
            };
        }
        if (state === "inactive") {
            return {
                text: _V("ui", "status_inactive"),
                className: "spm-status-warn",
            };
        }
        return {
            text: _V("ui", "status_unknown"),
            className: "spm-status-off",
        };
    },
    encodeOverviewValue: function (value) {
        return Ext.util.Format.htmlEncode(
            String(value === null || value === undefined ? "" : value)
        );
    },
    createOverviewCardHtml: function (className, title, bodyHtml) {
        return (
            '<div class="spm-card ' +
            className +
            '">' +
            '<div class="spm-card-title">' +
            this.encodeOverviewValue(title) +
            "</div>" +
            bodyHtml +
            "</div>"
        );
    },
    createOverviewKeyValueHtml: function (label, value, valueId, valueClass) {
        return (
            '<div class="spm-kv">' +
            '<span class="spm-k">' +
            this.encodeOverviewValue(label) +
            "</span>" +
            '<span class="spm-v ' +
            (valueClass || "") +
            '"' +
            (valueId ? ' id="' + valueId + '"' : "") +
            ">" +
            this.encodeOverviewValue(value) +
            "</span>" +
            "</div>"
        );
    },
    buildOverviewHtml: function (status, config) {
        var statusDisplay = this.getStatusPresentation(status, config);
        var dsmVersion = _V("ui", "dsm_version_unknown");
        if (!status.loadError && status.major) {
            dsmVersion = "DSM " + status.major + "." + status.minor;
            if (status.base) {
                dsmVersion += " (" + status.base + ")";
            }
        }

        var trustText = _V("ui", "unknown");
        var trustClass = "spm-status-off";
        if (!config.loadError) {
            if (config.trustSignature) {
                trustText = _V("ui", "signature_trust_enabled");
                trustClass = "spm-status-ok";
            } else {
                trustText = _V("ui", "signature_trust_disabled");
                trustClass = "spm-status-warn";
            }
        }

        var activationVisible = !status.active && !status.loadError;
        var activationStyle = activationVisible ? "" : ' style="display: none;"';
        var statusBody =
            this.createOverviewKeyValueHtml(
                _V("ui", "status"),
                statusDisplay.text,
                "spm_status_value",
                statusDisplay.className
            ) +
            this.createOverviewKeyValueHtml(
                _V("ui", "dsm_version"),
                dsmVersion,
                "spm_dsm_version",
                ""
            ) +
            '<div id="spm_activation_box" class="spm-activation-box"' +
            activationStyle +
            ">" +
            '<div class="spm-hint">' +
            this.encodeOverviewValue(_V("ui", "activate_hint")) +
            "</div>" +
            '<button type="button" id="spm_activate_button" class="spm-action-button">' +
            this.encodeOverviewValue(_V("ui", "activate")) +
            "</button>" +
            "</div>";

        var authorizationBody =
            this.createOverviewKeyValueHtml(
                _V("ui", "trust_signature"),
                trustText,
                "spm_trust_value",
                trustClass
            ) +
            this.createOverviewKeyValueHtml(
                _V("ui", "authorization_mode"),
                _V("ui", "authorization_uid"),
                "",
                ""
            );

        var switchDisabled = config.loadError ? " disabled" : "";
        var controlBody =
            '<div class="spm-hint">' +
            this.encodeOverviewValue(_V("ui", "effective_switch_hint")) +
            "</div>" +
            '<button type="button" id="spm_enabled_switch_button" class="spm-action-button"' +
            switchDisabled +
            ">" +
            this.encodeOverviewValue(this.getEffectiveSwitchText(config)) +
            "</button>";

        var noteBody =
            '<div class="spm-copy">' +
            this.encodeOverviewValue(_V("ui", "permission_note")) +
            "</div>";

        return (
            '<div id="spm_overview_grid" class="spm-card-grid">' +
            this.createOverviewCardHtml(
                activationVisible
                    ? "spm-card-status spm-card-scrollable"
                    : "spm-card-status",
                _V("ui", "overview_status_section"),
                statusBody
            ) +
            this.createOverviewCardHtml(
                "spm-card-auth",
                _V("ui", "overview_permissions_section"),
                authorizationBody
            ) +
            this.createOverviewCardHtml(
                "spm-card-control",
                _V("ui", "overview_control_section"),
                controlBody
            ) +
            this.createOverviewCardHtml(
                "spm-card-info",
                _V("ui", "permission_note_title"),
                noteBody
            ) +
            "</div>"
        );
    },
    createOverview: function () {
        var status = this.loadStatus();
        var config = this.loadConfig();
        this.statusData = status;
        this.configData = config;

        return new Ext.Panel({
            id: "spm_overview_panel",
            cls: "spm-overview-panel",
            border: false,
            height: 475,
            bodyStyle: "background: transparent; padding: 0;",
            html: this.buildOverviewHtml(status, config),
            listeners: {
                afterrender: function () {
                    this.resizeOverviewPanel();
                    this.bindOverviewActions();
                },
                scope: this,
            },
        });
    },
    resizeOverviewPanel: function (height) {
        var panel = Ext.getCmp("spm_overview_panel");
        var grid = Ext.get("spm_overview_grid");
        if (!panel || !grid) {
            return;
        }
        height = height || panel.getHeight();
        if (height > 0) {
            grid.setHeight(Math.max(260, height));
        }
    },
    bindOverviewActions: function () {
        var switchButton = Ext.get("spm_enabled_switch_button");
        if (switchButton) {
            switchButton.on(
                "click",
                function (event) {
                    if (event) {
                        event.stopEvent();
                    }
                    this.onToggleEffectiveSwitch();
                },
                this
            );
        }
        var activateButton = Ext.get("spm_activate_button");
        if (activateButton) {
            activateButton.on(
                "click",
                function (event) {
                    if (event) {
                        event.stopEvent();
                    }
                    this.onOverviewActivate();
                },
                this
            );
        }
    },
    onOverviewActivate: function () {
        if (
            this.statusData &&
            this.statusData.major == 7 &&
            (this.statusData.minor == 0 || this.statusData.minor == 1)
        ) {
            this.onActiveDirectly();
        } else {
            this.onActive();
        }
    },
    updateOverview: function (status) {
        this.statusData = status;

        var statusField = Ext.get("spm_status_value");
        if (statusField) {
            var presentation = this.getStatusPresentation(status, this.configData);
            statusField.dom.textContent = presentation.text;
            statusField.dom.className = "spm-v " + presentation.className;
        }

        var visible = !status.active && !status.loadError;
        var activationBox = Ext.get("spm_activation_box");
        if (activationBox) {
            if (visible) {
                activationBox.show();
            } else {
                activationBox.hide();
            }
        }

        this.updateEffectiveSwitchButton();
    },
    setOverviewActive: function (active) {
        var status = Ext.apply({}, this.statusData || {});
        status.active = active;
        status.loadError = false;
        this.updateOverview(status);
    },
    getEffectiveSwitchText: function (config) {
        if (!config || config.loadError) {
            return _V("ui", "effective_switch_unknown");
        }
        return config.enabled === false
            ? _V("ui", "effective_switch_off")
            : _V("ui", "effective_switch_on");
    },
    updateEffectiveSwitchButton: function () {
        var button = Ext.get("spm_enabled_switch_button");
        if (!button) {
            return;
        }
        var config = this.configData || {loadError: true};
        button.dom.disabled = !!(config.loadError || this.switchUpdating);
        var text = this.getEffectiveSwitchText(config);
        if (typeof button.dom.textContent !== "undefined") {
            button.dom.textContent = text;
        } else {
            button.dom.innerText = text;
        }
    },
    onToggleEffectiveSwitch: function () {
        if (
            this.switchUpdating ||
            !this.configData ||
            this.configData.loadError
        ) {
            return;
        }
        this.setEffectiveSwitch(this.configData.enabled === false);
    },
    setEffectiveSwitch: function (enabled) {
        if (this.switchUpdating) {
            return;
        }
        this.switchUpdating = true;
        this.updateEffectiveSwitchButton();
        Ext.Ajax.request({
            url: "/webman/3rdparty/SimplePermissionManager/cgi/update-config.cgi",
            method: "POST",
            timeout: 60000,
            jsonData: {
                enabled: enabled,
            },
            success: function (response) {
                var result = null;
                try {
                    result = Ext.decode(response.responseText);
                } catch (error) {
                    console.log("invalid update-config response", error);
                }
                this.finishEffectiveSwitchUpdate(result);
            },
            failure: function (response) {
                console.log("update-config request failed", response);
                this.finishEffectiveSwitchUpdate(null);
            },
            scope: this,
        });
    },
    finishEffectiveSwitchUpdate: function (result) {
        var success =
            result &&
            result.success === true &&
            typeof result.enabled === "boolean";

        if (success) {
            this.configData.enabled = result.enabled;
            this.configData.loadError = false;
            this.updateOverview(this.statusData);
        } else {
            this.showAppMessage(
                _V("ui", "effective_switch"),
                _V("ui", "update_config_failed"),
                Ext.MessageBox.WARNING
            );
        }

        this.switchUpdating = false;
        this.updateEffectiveSwitchButton();
    },
    showAppMessage: function (title, message, icon) {
        this.getMsgBox().show({
            title: title,
            msg: Ext.util.Format.htmlEncode(String(message)),
            buttons: Ext.MessageBox.OK,
            icon: icon || Ext.MessageBox.WARNING,
            minWidth: 380,
            maxWidth: 520,
        });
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
        var me = this;
        this.getMsgBox().show({
            title: _V("ui", "clear_logs_title"),
            msg: Ext.util.Format.htmlEncode(_V("ui", "clear_logs_confirm")),
            buttons: Ext.MessageBox.YESNO,
            icon: Ext.MessageBox.WARNING,
            minWidth: 380,
            maxWidth: 520,
            fn: function (button) {
                if (button === "yes") {
                    me.performClearAuditLogs();
                }
            },
        });
    },
    performClearAuditLogs: function () {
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
                    this.showAppMessage(
                        _V("ui", "clear_logs_title"),
                        String.format(
                            _V("ui", "clear_logs_success"),
                            result.cleared || 0
                        ),
                        Ext.MessageBox.INFO
                    );
                } else {
                    this.showAppMessage(
                        _V("ui", "clear_logs_title"),
                        _V("ui", "clear_logs_failed"),
                        Ext.MessageBox.WARNING
                    );
                }
            },
            failure: function (response) {
                console.log("clear-audit-logs request failed", response);
                this.showAppMessage(
                    _V("ui", "clear_logs_title"),
                    _V("ui", "clear_logs_failed"),
                    Ext.MessageBox.WARNING
                );
            },
            scope: this,
        });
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
