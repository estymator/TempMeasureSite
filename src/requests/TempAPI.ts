import axios from 'axios';
import { TempDTO } from './TempDTO';
import { getTempEndpoint, getTempsEndpoint } from '@/requests/AxiosConstants';
import { fetchDateFromString } from '@/utils/DateUtils';

interface TempAPI {
  getTemp(temp: TempDTO, sensorId: number): void;
  getTemps(sensorId: number): Promise<TempDTO[]>;
}

export class TempApiImplementation implements TempAPI {
  getTemp(temp: TempDTO, sensorId: number): void {
    axios
      .get(getTempEndpoint(sensorId))
      .then((response) => {
        let data: String[] = response.data.split('-');
        temp.temperature = +data[0];
        temp.date = fetchDateFromString(data[1]);
      })
      .catch((error) => {
        console.log(error);
      });
  }

  async getTemps(sensorId: number): Promise<TempDTO[]> {
    const response = await axios.get<string>(getTempsEndpoint(sensorId));
    const temperatures: TempDTO[] = [];

    response.data.split('\n').forEach((tempRow) => {
      const parsedRow = tempRow.split('-');
      if (parsedRow.length === 2) {
        temperatures.push(
          new TempDTO(+parsedRow[0], fetchDateFromString(parsedRow[1]))
        );
      }
    });

    return temperatures;
  }
}
