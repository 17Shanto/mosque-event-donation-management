import { SetMetadata, HttpStatus } from '@nestjs/common';

export const RESPONSE_MESSAGE_KEY = 'response_meta';

export const ResponseMessage = (
  message: string,
  statusCode?: HttpStatus | number,
) => SetMetadata(RESPONSE_MESSAGE_KEY, { message, statusCode });
