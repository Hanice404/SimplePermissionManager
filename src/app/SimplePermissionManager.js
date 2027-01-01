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
                items: this.createOverview(),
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
        Ext.each(this.grids, function (grid) {
            if (grid && grid.setHeight) {
                grid.setHeight(height);
            }
        });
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
                color: "#1e7a4b",
            };
        }
        if (state === "disabled") {
            return {
                text: _V("ui", "status_disabled"),
                color: "#65758b",
            };
        }
        if (state === "inactive") {
            return {
                text: _V("ui", "status_inactive"),
                color: "#b26a00",
            };
        }
        return {
            text: _V("ui", "status_unknown"),
            color: "#65758b",
        };
    },
    createOverviewRow: function (label, value, options) {
        options = options || {};
        var valueField = {
            xtype: "syno_displayfield",
            value: value,
            width: options.width || 360,
        };
        if (options.id) {
            valueField.id = options.id;
        }
        if (options.style) {
            valueField.style = options.style;
        }
        return {
            xtype: "syno_compositefield",
            hideLabel: true,
            items: [
                {
                    xtype: "syno_displayfield",
                    value: label + _T("common", "pure_colon"),
                    width: 160,
                },
                valueField,
            ],
        };
    },
    createOverviewButtonRow: function (button) {
        return {
            xtype: "panel",
            border: false,
            bodyStyle: "background: transparent; padding: 0;",
            layout: "fit",
            height: 34,
            anchor: "100%",
            items: [button],
        };
    },
    createOverview: function () {
        var status = this.loadStatus();
        var config = this.loadConfig();
        this.statusData = status;
        this.configData = config;

        var statusDisplay = this.getStatusPresentation(status, config);
        var dsmVersion = _V("ui", "dsm_version_unknown");
        if (!status.loadError && status.major) {
            dsmVersion = "DSM " + status.major + "." + status.minor;
            if (status.base) {
                dsmVersion += " (" + status.base + ")";
            }
        }

        var trustText = _V("ui", "unknown");
        var trustStyle = {color: "#65758b"};
        if (!config.loadError) {
            if (config.trustSignature) {
                trustText = _V("ui", "signature_trust_enabled");
                trustStyle = {color: "#1e7a4b", fontWeight: "600"};
            } else {
                trustText = _V("ui", "signature_trust_disabled");
                trustStyle = {color: "#b26a00", fontWeight: "600"};
            }
        }

        var statusFieldSet = new SYNO.ux.FieldSet({
            title: _V("ui", "overview_status_section"),
            collapsible: false,
            items: [
                this.createOverviewRow(
                    _V("ui", "status"),
                    statusDisplay.text,
                    {
                        id: "overview_status_value",
                        style: {
                            color: statusDisplay.color,
                            fontWeight: "600",
                        },
                    }
                ),
                this.createOverviewRow(
                    _V("ui", "dsm_version"),
                    dsmVersion,
                    {width: 360}
                ),
            ],
        });

        var authorizationFieldSet = new SYNO.ux.FieldSet({
            title: _V("ui", "overview_permissions_section"),
            collapsible: false,
            items: [
                this.createOverviewRow(
                    _V("ui", "trust_signature"),
                    trustText,
                    {style: trustStyle, width: 360}
                ),
                this.createOverviewRow(
                    _V("ui", "authorization_mode"),
                    _V("ui", "authorization_uid"),
                    {width: 360}
                ),
            ],
        });

        var switchButton = {
            id: "spm_enabled_switch_button",
            xtype: "syno_button",
            btnStyle: "blue",
            text: this.getEffectiveSwitchText(config),
            disabled: config.loadError,
            handler: this.onToggleEffectiveSwitch.bind(this),
        };
        var switchRow = this.createOverviewButtonRow(switchButton);
        switchRow.id = "spm_effective_switch_panel";

        var controlFieldSet = new SYNO.ux.FieldSet({
            title: _V("ui", "overview_control_section"),
            collapsible: false,
            items: [
                {
                    xtype: "syno_displayfield",
                    hideLabel: true,
                    value: _V("ui", "effective_switch_hint"),
                    width: 600,
                },
                switchRow,
            ],
        });

        var activeHandler = this.onActive.bind(this);
        if (status.major == 7 && (status.minor == 0 || status.minor == 1)) {
            activeHandler = this.onActiveDirectly.bind(this);
        }
        var activeButton = {
            id: "active_button",
            xtype: "syno_button",
            btnStyle: "blue",
            text: _V("ui", "activate"),
            handler: activeHandler,
        };
        var activationRow = this.createOverviewButtonRow(activeButton);
        var activationFieldSet = new SYNO.ux.FieldSet({
            id: "spm_activation_fieldset",
            title: _V("ui", "overview_activation_section"),
            collapsible: false,
            hidden: status.active || status.loadError,
            items: [
                {
                    xtype: "syno_displayfield",
                    hideLabel: true,
                    value: _V("ui", "activate_hint"),
                    width: 600,
                },
                activationRow,
            ],
        });

        var noteFieldSet = new SYNO.ux.FieldSet({
            title: _V("ui", "permission_note_title"),
            collapsible: false,
            items: [
                {
                    xtype: "syno_displayfield",
                    hideLabel: true,
                    value: _V("ui", "permission_note"),
                    width: 600,
                },
            ],
        });

        return [
            statusFieldSet,
            authorizationFieldSet,
            controlFieldSet,
            activationFieldSet,
            noteFieldSet,
        ];
    },
    updateOverview: function (status) {
        this.statusData = status;

        var statusField = Ext.getCmp("overview_status_value");
        if (statusField) {
            var presentation = this.getStatusPresentation(status, this.configData);
            statusField.setValue(presentation.text);
            statusField.style = {
                color: presentation.color,
                fontWeight: "600",
            };
            if (statusField.el) {
                statusField.el.setStyle({
                    color: presentation.color,
                    "font-weight": "600",
                });
            }
        }

        var visible = !status.active && !status.loadError;
        var activationFieldSet = Ext.getCmp("spm_activation_fieldset");
        if (activationFieldSet) {
            if (visible) {
                activationFieldSet.show();
            } else {
                activationFieldSet.hide();
            }
            if (activationFieldSet.ownerCt && activationFieldSet.ownerCt.doLayout) {
                activationFieldSet.ownerCt.doLayout();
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
        var button = Ext.getCmp("spm_enabled_switch_button");
        if (!button) {
            return;
        }
        var config = this.configData || {loadError: true};
        if (button.setText) {
            button.setText(this.getEffectiveSwitchText(config));
        }
        if (config.loadError) {
            if (button.disable) {
                button.disable();
            }
        } else if (button.enable) {
            button.enable();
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
        var button = Ext.getCmp("spm_enabled_switch_button");
        if (button && button.disable) {
            button.disable();
        }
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
