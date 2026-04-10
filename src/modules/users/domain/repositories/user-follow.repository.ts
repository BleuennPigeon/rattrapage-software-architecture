export type FollowRelation = {
  followerId: string;
  followedId: string;
  followedAt: Date;
};

export type FollowUserListItem = {
  id: string;
  username: string;
  followedAt: string;
};

export type PaginatedFollowUsers = {
  users: FollowUserListItem[];
  total: number;
  page: number;
  pageSize: number;
};

export abstract class UserFollowRepository {
  public abstract createFollow(
    followerId: string,
    followedId: string,
  ): Promise<FollowRelation | null>;

  public abstract removeFollow(
    followerId: string,
    followedId: string,
  ): Promise<boolean>;

  public abstract isFollowing(
    followerId: string,
    followedId: string,
  ): Promise<boolean>;

  public abstract listFollowers(
    userId: string,
    page: number,
    pageSize: number,
  ): Promise<PaginatedFollowUsers>;

  public abstract listFollowing(
    userId: string,
    page: number,
    pageSize: number,
  ): Promise<PaginatedFollowUsers>;

  public abstract getFollowerIdsOfUser(userId: string): Promise<string[]>;
}
