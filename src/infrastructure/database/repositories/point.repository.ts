import { EntityRepository, raw, RequiredEntityData } from '@mikro-orm/postgresql';
import { Point, PointType } from '../../../core/entities/point.entity';
import { IPointRepository } from '../../../core/repositories/point.repository.interface';

export class PointRepository extends EntityRepository<Point> implements IPointRepository {

  async findById(geopointid: string): Promise<Point | null> {
    return this.findOne({ geopointid: geopointid }, { populate: ['user'] });
  }

  async findByType(type: PointType): Promise<Point[]> {
    return this.find({ type });
  }

  async findByProximity(lat: number, long: number, radius: number, type?: PointType): Promise<Point[]> {
    // let query = `SELECT 
    //                     gp.*,
    //                     u.username,
    //                     u.email,
    //                     ST_Distance(
    //                     ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
    //                     ST_SetSRID(ST_MakePoint(gp.longitude, gp.latitude), 4326)::geography
    //                     ) as distance
    //                 FROM geo_points gp
    //                 INNER JOIN users u ON gp.userid = u.userid
    //                 WHERE ST_DWithin(
    //                     ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
    //                     ST_SetSRID(ST_MakePoint(gp.longitude, gp.latitude), 4326)::geography,
    //                     ?
    //                 )`;

    // const params: any[] = [long, lat, long, lat, radius * 1000];
    // let paramCount = 5;

    // if (type) {
    //   paramCount++;
    //   query += ` AND gp.type = ?`;
    //   params.push(type);
    // }

    // query += ` ORDER BY distance ASC`;
    // const result = await this.getEntityManager().execute(query, params);

    // return result.map((row: any) => {
    //   const point = this.getEntityManager().map(Point, row);
    //   (point as any).distance = row.distance;

    //   return point;
    // });

    const query = this.createQueryBuilder('gp')
      .select([
        'gp.*',
        'u.username',
        'u.email',
        raw(`ST_Distance(
        ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
        ST_SetSRID(ST_MakePoint(gp.longitude, gp.latitude), 4326)::geography
      )`, [long, lat]).as('distance')
      ]).join('gp.user', 'u')
      .where(raw(`ST_DWithin(
      ST_SetSRID(ST_MakePoint(?, ?), 4326)::geography,
      ST_SetSRID(ST_MakePoint(gp.longitude, gp.latitude), 4326)::geography,
      ?)`, [long, lat, radius * 1000]));

    if (type)
      query.andWhere({ type });

    const result = await query.execute('all', true);

    return result.map((row: any) => {
      const point = this.getEntityManager().map(Point, row);
      (point as any).distance = row.distance;

      return point;
    });
  }

  async findByUser(userId: string): Promise<Point[]> {
    return this.find({ user: { userid: userId } }, { populate: ['user'] });
  }

  async createPoint(pointData: RequiredEntityData<Point>): Promise<Point> {
    pointData.geom = {
      type: 'Point',
      coordinates: [pointData.longitude!, pointData.latitude!]
    };

    const point = this.create(pointData);
    await this.getEntityManager().persistAndFlush(point);

    return point;
  }

  async updatePoint(point: Point): Promise<Point> {
    await this.getEntityManager().persistAndFlush(point);

    return point;
  }

  async deletePoint(geopointid: string): Promise<boolean> {
    const point = await this.findOne({ geopointid });
    if (point) {
      await this.getEntityManager().removeAndFlush(point);

      return true;
    }

    return false
  }
}