import { Point, PointType } from '../entities/point.entity';

export interface IPointRepository {
  findAll(): Promise<Point[]>;
  findByType(type: PointType): Promise<Point[]>;
  findById(geopointid: string): Promise<Point | null>;
  findByProximity(lat: number, long: number, radius: number, type?: PointType): Promise<Point[]>;
  createPoint(pointData: Point): Promise<Point>;
  updatePoint(point: Point): Promise<Point>;
  deletePoint(geopointid: string): Promise<boolean>;
  findByUser(userId: string): Promise<Point[]>;
}