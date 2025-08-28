import React, { useCallback, useEffect, useState } from "react";
import { Card } from "react-bootstrap";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import timezone from "dayjs/plugin/timezone";
import timeServices from "services/timeServices";
import { useDispatch, useSelector } from "react-redux";
import { roleSelector } from "stores/selectors/auth.selector";
import { Message } from "components/Dialog/utils";
import { getData } from "helpers/responseServices";
import { combineText } from "helpers/string";
import { getTimezone } from "helpers/timezone";
import SingleSelect from "components/input/singleSelect";
import InputEL from "components/input/Text";
import InputNumber from "components/input/Number";
import Radio from "components/input/Radio";
import ButtonIcon from "components/Button/ButtonIcon";
import { ActionType } from "components/Dialog/constant";
import ButtonDefault from "components/Button/ButtonDefault";
import { checkHasRole } from "configs/userRole";
import { formatTimeZones } from "./constants";

dayjs.extend(utc);
dayjs.extend(timezone);

export default function Time(props) {
  const { roles } = props;
  const dispatch = useDispatch();
  const role = useSelector(roleSelector);
  const canWrite = () => checkHasRole(roles, role);
  const [timezone, setTimezone] = useState(null);
  const [configOriginal, setConfigOriginal] = useState({});
  const [selectedType, setSelectedType] = useState("");
  const [dateManually, setDateManually] = useState(null);
  const [timeManually, setTimeManually] = useState(null);
  const [servers, setServers] = useState([]);
  const [serversOriginal, setServersOriginal] = useState([]);
  const [cycleTime, setCycleTime] = useState(0);
  const handleChangeType = (event) => {
    setSelectedType(event.target.value);
  };

  const onAddServer = useCallback(() => {
    const newServers = [...servers];
    newServers.push({
      system_time_id: configOriginal.id, // system_time_id fix = 1
      address: "",
    });
    setServers(newServers);
  }, [configOriginal, servers]);

  const onDeleteServer = useCallback(
    (index) => {
      const newServers = [...servers];
      newServers.splice(index, 1);
      setServers(newServers);
    },
    [servers]
  );

  const onChangeServer = useCallback(
    (e, index) => {
      const newServers = [...servers];
      newServers.splice(index, 1, {
        ...newServers[index],
        address: e.target.value,
      });
      setServers(newServers);
    },
    [servers]
  );

  const tz = getTimezone();
  const getDate = () => dayjs().tz(tz).format("YYYY-MM-DD");
  const getTime = () => dayjs().tz(tz).format("HH:mm:ss");

  const [currentDate, setCurrentDate] = React.useState(getDate());
  const [currentTime, setCurrentTime] = React.useState(getTime());

  React.useEffect(() => {
    setInterval(() => {
      setCurrentDate(getDate());
      setCurrentTime(getTime());
    }, 1000);
  }, []);

  const getConfig = useCallback(async () => {
    try {
      const dataConfig = await timeServices.sysTime.get();
      const { isSuccess, data, errorMessage } = getData(dataConfig);
      if (isSuccess) {
        const tz = data.time_zone ?? TIMEZONES[0];
        setConfigOriginal({
          ...data,
          manually_date: data.manually_date
            ? dayjs(data.manually_date, "YYYY-MM-DD")
            : dayjs(),
          manually_time: data.manually_time ? data.manually_time : "12:00",
          time_zone: tz,
        });
        setCycleTime(data.cycle_time ?? 1800);
        setTimezone(tz);
        setDateManually(
          data.manually_date ? dayjs(data.manually_date, "YYYY-MM-DD") : dayjs()
        );
        setTimeManually(data.manually_time ? data.manually_time : "12:00");
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  }, [dispatch]);

  const getNTPServers = useCallback(async () => {
    try {
      const servers = await timeServices.NTPServer.fetAll();
      const { isSuccess, data, errorMessage } = getData(servers);
      if (isSuccess) {
        setServers(data);
        setServersOriginal(data);
      } else dispatch(Message.Error.Show(errorMessage));
    } catch (error) {
      dispatch(Message.Error.Show());
    }
  }, [dispatch]);

  const saveSever = useCallback(() => {
    const orderServer = servers.map((server, index) => ({ ...server, index }));
    const serversAdd = orderServer.filter((server) => !server.id);
    const serversDelete = serversOriginal.filter(
      (server) => !servers.map((i) => i.id).includes(server.id)
    );
    const serversUpdate = orderServer.filter(
      (server) =>
        server.id && !serversDelete.map((i) => i.id).includes(server.id)
    );

    (async () => {
      await Promise.all(
        serversAdd.map(async (server) => {
          await timeServices.NTPServer.create(server);
        })
      );
    })();
    (async () => {
      await Promise.all(
        serversDelete.map(async (server) => {
          await timeServices.NTPServer.deleteById(server.id);
        })
      );
    })();

    (async () => {
      await Promise.all(
        serversUpdate.map(async (server) => {
          await timeServices.NTPServer.update(server);
        })
      );
    })();
  }, [servers, serversOriginal]);

  const saveConfig = useCallback(
    (date, time, userNtpServerList, setTimeManually = 0) => {
      (async () => {
        const newConfig = {
          time_zone: "Etc/GMT+0",
          set_time_manually: setTimeManually,
          manually_date: currentDate,
          manually_time: currentTime,
          use_ntp_server: 1,
          use_ntp_server_list: userNtpServerList,
          cycle_time: cycleTime,
        };
        try {
          const response = await timeServices.sysTime.update(newConfig);
          const { isSuccess, errorMessage } = getData(response);
          if (isSuccess) {
            dispatch(Message.Success.Show("Saved configuration successfully"));
            getConfig();
            getNTPServers();
          } else dispatch(Message.Error.Show(errorMessage));
        } catch (error) {
          dispatch(Message.Error.Show());
        }
      })();
    },
    [cycleTime, dispatch, getConfig, getNTPServers, timezone]
  );

  const onSave = useCallback(() => {
    const userNtpServerList = servers.map((item) => item.address);
    if (selectedType === "ntp-servers") {
      if (!servers.length) {
        dispatch(Message.Error.Show("At least a server"));
      } else {
        const serversEmpty = servers.filter((server) => !server.address.trim());
        if (serversEmpty.length) {
          dispatch(Message.Error.Show("Server address cannot be empty"));
        } else {
          saveSever();
          saveConfig(
            configOriginal.manually_date,
            configOriginal.manually_time,
            userNtpServerList
          );
        }
      }
    } else if (selectedType === "manually") {
      saveConfig(dateManually, timeManually, userNtpServerList, 1);
    } else {
      saveConfig(dateManually, timeManually, userNtpServerList, 0);
    }
  }, [
    servers,
    selectedType,
    dispatch,
    saveSever,
    saveConfig,
    configOriginal.manually_date,
    configOriginal.manually_time,
    dateManually,
    timeManually,
  ]);

  useEffect(() => {
    getConfig();
    getNTPServers();
  }, [getConfig, getNTPServers]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* <SingleSelect
        title="Select Timezone"
        selected={timezone}
        listOptions={formatTimeZones}
        onSelect={(newValue) => {
          setTimezone(newValue);
        }}
        onBlur={() => {
          if (!timezone) {
            setTimezone(configOriginal.time_zone);
          }
        }}
        disabled={!canWrite()}
      />

      <Radio
        label="Set time manually:"
        value="manually"
        checked={selectedType === "manually"}
        disabled={!canWrite()}
        onChange={handleChangeType}
      /> */}

      <div style={{ display: "flex", gap: "20px" }}>
        <InputEL value={currentDate} disabled={true} label={"Date:"} />
        <InputEL value={currentTime} disabled={true} label={"Time:"} />
      </div>

      <Radio
        label="Specify NTP servers:"
        value="ntp-servers"
        checked={selectedType === "ntp-servers"}
        disabled={!canWrite()}
        onChange={handleChangeType}
      />

      <Card
        className={
          selectedType === "ntp-servers"
            ? "custom-card"
            : "custom-card custom-disabled"
        }
      >
        <Card.Body>
          <h5>
            {" "}
            <b>
              Add one or more NTP servers to get the most accurate time.
            </b>{" "}
          </h5>
          <InputNumber
            label="Server cycle time:"
            value={cycleTime}
            onChange={(value) => setCycleTime(value)}
            disabled={!canWrite()}
            max={100000}
            min={0}
          />
          {servers?.map((server, index) => {
            return (
              <div
                key={combineText("servers", index)}
                style={{ display: "flex", marginTop: "24px", gap: "20px" }}
              >
                <div style={{ flex: 1 }}>
                  <InputEL
                    label={`Server ${index + 1} Address:`}
                    value={server.address}
                    change={(e) => onChangeServer(e, index)}
                    disabled={!canWrite()}
                  />
                </div>
                {canWrite() && (
                  <div style={{ alignSelf: "end" }}>
                    <ButtonIcon
                      action={() => onDeleteServer(index)}
                      type={ActionType.Delete}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </Card.Body>
        <Card.Footer className="card-footer">
          {canWrite() && (
            <ButtonDefault content="Add more" action={onAddServer} />
          )}
        </Card.Footer>
      </Card>
      {canWrite() && (
        <div
          style={{ display: "flex", justifyContent: "end", paddingTop: "12px" }}
        >
          <ButtonDefault content="Save" action={onSave} />
        </div>
      )}
    </div>
  );
}
