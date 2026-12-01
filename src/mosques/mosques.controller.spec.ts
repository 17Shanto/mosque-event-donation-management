import { Test, TestingModule } from '@nestjs/testing';
import { MosquesController } from './mosques.controller.js';

describe('MosquesController', () => {
  let controller: MosquesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MosquesController],
    }).compile();

    controller = module.get<MosquesController>(MosquesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
