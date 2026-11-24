import axios from "axios";

export function fetch(url) {
  return axios.get(url).then((response) => response.data);
}

export function downloadResource(url) {
  return axios
    .get(url, { responseType: "arraybuffer" })
    .then((response) => response.data);
}
