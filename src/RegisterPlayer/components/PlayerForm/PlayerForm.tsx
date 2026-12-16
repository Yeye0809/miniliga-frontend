import {FormInput} from "../FormInput/FormInput";
import {FormSelect} from "../PlayerSelect/FormSelect";
import {FormActions} from "../FormActions/FormActions";
import "./PlayerForm.css";
import { BallIcon, PhoneIcon, ShieldIcon, ShirtIcon } from "../icons/Icons";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import type { PlayerRequest, PlayerResponse } from "../../../player/interfaces/player-interface";
import { createPlayer, updatePlayer } from "../../actions/playerServices";
import { useTournament } from "../../../context/useTournament";

const POSITIONS = ["PORTERO", "DEFENSA", "MEDIOCAMPISTA", "DELANTERO"];

interface Prosp{
  onClose : ()=> void;
  torneoId: number;
  player?: PlayerResponse;
}

const inititalData : PlayerRequest = {
    nombre : '',
    apellido : '',
    telefono : '',
    equipo : '',
    posicion : '',
    shirtNumber : ''
  };


export const PlayerForm = ({onClose, torneoId, player} :Prosp)=> {

  const {teams, setPlayers, reLoadTeams} = useTournament();
  const [formData, setFormData] = useState<PlayerRequest>(() => player ? {
    nombre: player.nombre,
    apellido: player.apellido,
    telefono: player.telefono,
    equipo: player.equipo,
    posicion: player.posicion,
    shirtNumber: String(player.shirtNumber ?? ""),
    torneoId,
  } : inititalData);
  const [error, setError] = useState("");



  const handleChange = (e : ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const {name, value} = e.target;

      setFormData((prev) => ({...prev, [name] : value}));
  }

  const handleSubmit = async(e : FormEvent<HTMLElement>) =>{
      e.preventDefault();
      setError("");
      try {
        if (player) {
          const playerUpdated = await updatePlayer(player.id, torneoId, formData);
          setPlayers((playersCurrent) => playersCurrent.map((current) => (
            current.id === playerUpdated.id ? playerUpdated : current
          )));
        } else {
          const playerCreated = await createPlayer({ ...formData, torneoId });
          setPlayers((playersPrev) => [...playersPrev, playerCreated]);
          setFormData(inititalData);
        }
        onClose();
      } catch (createError) {
        setError(createError instanceof Error ? createError.message : "No se pudo guardar el jugador.");
      }
  }

  useEffect(()=>{
    void reLoadTeams().catch((loadError: unknown) => {
      setError(loadError instanceof Error ? loadError.message : "No se pudieron cargar los equipos.");
    });
  },[reLoadTeams])


  return (
    <form className="player-formData" noValidate onSubmit={handleSubmit}>
      <div className="player-formData-row">
        <FormInput label="Nombre" placeholder="Ej. Juan" name="nombre" value={formData.nombre} onChange={handleChange}/>
        <FormInput label="Apellido" placeholder="Ej. Pérez" name="apellido" value={formData.apellido} onChange={handleChange}/>
      </div>

      <FormInput
        label="Teléfono"
        placeholder="Ej. +57 300 123 4567"
        type="tel"
        name="telefono"
        icon={<PhoneIcon />}
        value={formData.telefono} 
        onChange={handleChange}
      />

      <FormSelect
        label="Posición"
        placeholder="Selecciona una posición"
        options={POSITIONS}
        getValue={ (position) => position}
        getLabel={ (position) => position}
        value={formData.posicion} 
        onChange={handleChange}
        name="posicion"
        icon={<BallIcon />}
      />

      {player ? (
        <p className="player-formData-team">Equipo asignado: <strong>{player.equipo}</strong></p>
      ) : (
        <FormSelect
          label="Equipo"
          placeholder="Selecciona un equipo"
          options={teams}
          getValue={(team) => team.nombre}
          getLabel={(team) => team.nombre}
          onChange={handleChange}
          value={formData.equipo}
          name="equipo"
          icon={<ShieldIcon />}
        />
      )}

      <FormInput
        label="N° camiseta"
        placeholder="Ej. 10"
        type="number"
        name="shirtNumber"
        icon={<ShirtIcon />}
        value={formData.shirtNumber} 
        onChange={handleChange}
      />

      <FormActions onClose={onClose} submitLabel={player ? "Guardar cambios" : "Guardar"} />
      {error && <p role="alert">{error}</p>}
    </form>
  );
}

