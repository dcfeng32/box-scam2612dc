import {openApiRequest} from './open-api';


export function login(code: string) {
  return openApiRequest<IDevice>({
    url: `/app/users`,
    method: 'POST',
    dataType: 'json',
    data: {phone_id: code},
  });
}

