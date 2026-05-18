import List "mo:core/List";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import MixinObjectStorage "mo:caffeineai-object-storage/Mixin";
import Types "types/common";
import PicturesMixin "mixins/pictures-api";

actor {
  let accessControlState : AccessControl.AccessControlState;
  include MixinAuthorization(accessControlState);
  include MixinObjectStorage();

  let pictures : List.List<Types.Picture>;
  let state : { var nextPictureId : Nat };

  include PicturesMixin(accessControlState, pictures, state);
};
