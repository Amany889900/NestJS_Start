import { DeleteResult, HydratedDocument, Model, MongooseBulkSaveOptions, MongooseBulkWriteResult, ProjectionType, QueryOptions, RootFilterQuery, UpdateQuery, UpdateWriteOpResult } from "mongoose";

export class DBRepo<TDocument>{
    constructor(protected readonly model:Model<TDocument>){}

     async create(data: Partial<TDocument>): Promise<HydratedDocument<TDocument>> {
        return this.model.create(data);
    }

    async findOne(
        filter: RootFilterQuery<TDocument>,
        select?: ProjectionType<TDocument>,
        options?: QueryOptions<TDocument>
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOne(filter, select, options);
    }

    async find({
        filter,
        select,
        options
    }: {
        filter: RootFilterQuery<TDocument>;
        select?: ProjectionType<TDocument>;
        options?: QueryOptions<TDocument>;
    }): Promise<HydratedDocument<TDocument>[]> {
        return this.model.find(filter, select, options);
    }

    async paginate({
        filter,
        query,
        select,
        options
    }: {
        filter: RootFilterQuery<TDocument>;
        query: { page: number; limit: number };
        select?: ProjectionType<TDocument>;
        options?: QueryOptions<TDocument>;
    }) {
        let { page, limit } = query;
        if (page < 1) page = 1;
        page = page * 1 || 1;

        const skip = (page - 1) * limit;

        const finalOptions = {
            ...options,
            skip,
            limit
        };

        const count = await this.model.countDocuments({ deletedAt: { $exists: false } });
        const numOfPages = Math.ceil(count / limit);
        const docs = await this.model.find(filter, select, finalOptions);
        return { docs, currentPage: page, countDocuments: count, numOfPages };
    }

    async findOneAndUpdate(
        filter: RootFilterQuery<TDocument>,
        update: UpdateQuery<TDocument>,
        options: QueryOptions<TDocument> | null = { new: true }
    ): Promise<HydratedDocument<TDocument> | null> {
        return this.model.findOneAndUpdate(filter, update, options);
    }

    async updateOne(filter: RootFilterQuery<TDocument>, update: UpdateQuery<TDocument>): Promise<UpdateWriteOpResult> {
        return this.model.updateOne(filter, update);
    }


    async deleteOne(filter: RootFilterQuery<TDocument>): Promise<DeleteResult> {
        return this.model.deleteOne(filter);
    }

    async findOneAndDelete(
  filter: RootFilterQuery<TDocument>,
  options?: QueryOptions<TDocument>
): Promise<HydratedDocument<TDocument> | null> {
  return this.model.findOneAndDelete(filter, options);
}

}