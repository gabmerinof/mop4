import { Entity, PrimaryKey, Property, ManyToOne } from '@mikro-orm/postgresql';
import { User } from './user.entity';
import { GeoJsonGeometryType } from '../../infrastructure/common/type/GeoJsonGeometry.types';
import type { Geometry } from 'geojson';
import { PointRepository } from 'src/infrastructure/database/repositories/point.repository';

export enum PointType {
  ACCIDENT = 'accidente',
  CONGESTION = 'congestión',
  OBSTRUCTION = 'obstrucción',
  OTHER = 'otro'
}

@Entity({ tableName: 'geo_points', repository: () => PointRepository })
export class Point {
  @PrimaryKey({ type: 'uuid', defaultRaw: 'gen_random_uuid()' })
  geopointid!: string;

  @Property({ type: 'decimal' })
  latitude!: number;

  @Property({ type: 'decimal' })
  longitude!: number;

  @Property({ type: GeoJsonGeometryType, columnType: 'geometry' })
  geom!: Geometry;

  @Property({ type: 'string' })
  type!: PointType;

  @Property({ type: 'text', nullable: true })
  description?: string;

  @ManyToOne(() => User, {
    fieldName: 'userid',
    joinColumn: 'userid',
  })
  user!: User;

  @Property()
  createdAt: Date = new Date();

  @Property({ onUpdate: () => new Date() })
  updatedAt: Date = new Date();

  toJSON() {
    return {
      geopointid: this.geopointid,
      latitude: this.latitude,
      longitude: this.longitude,
      geom: this.geom,
      type: this.type,
      description: this.description,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      user: this.user.toJSON()
    };
  }

  constructor(latitude: number, longitude: number, type: PointType, user: User, description?: string) {
    this.latitude = latitude;
    this.longitude = longitude;
    this.type = type;
    this.user = user;
    this.description = description;
  }
}